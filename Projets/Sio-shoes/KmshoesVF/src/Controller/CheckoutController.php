<?php

namespace App\Controller;

use App\Entity\Order;
use App\Entity\OrderItem;
use App\Repository\OrderRepository;
use App\Service\CartService;
use App\Service\StripeService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/checkout')]
final class CheckoutController extends AbstractController
{
    private const SHIPPING_FREE_THRESHOLD = 100;
    private const SHIPPING_COST = 5.90;

    public function __construct(
        #[Autowire('%app_url%')]
        private string $appUrl
    ) {
    }

    #[Route(name: 'app_checkout', methods: ['GET'])]
    public function index(CartService $cartService, Request $request): Response
    {
        if (!$this->getUser()) {
            $this->addFlash('warning', 'Connectez-vous pour passer commande');
            return $this->redirectToRoute('app_login', ['_target_path' => $request->getRequestUri()]);
        }

        $cartItems = $cartService->getCartItems();
        if (empty($cartItems)) {
            $this->addFlash('warning', 'Votre panier est vide');
            return $this->redirectToRoute('app_cart');
        }

        $subtotal = $cartService->getSubtotal();
        $shippingCost = $subtotal >= self::SHIPPING_FREE_THRESHOLD ? 0 : self::SHIPPING_COST;
        $total = $subtotal + $shippingCost;

        return $this->render('checkout/index.html.twig', [
            'cartItems' => $cartItems,
            'subtotal' => $subtotal,
            'shippingCost' => $shippingCost,
            'total' => $total,
            'shippingFreeThreshold' => self::SHIPPING_FREE_THRESHOLD,
        ]);
    }

    #[Route('/stripe/create', name: 'app_checkout_stripe_create', methods: ['POST'])]
    public function createStripeSession(CartService $cartService, StripeService $stripeService, EntityManagerInterface $entityManager, Request $request): Response
    {
        if (!$this->getUser()) {
            $this->addFlash('warning', 'Connectez-vous pour passer commande');
            return $this->redirectToRoute('app_login', ['_target_path' => $this->generateUrl('app_checkout')]);
        }

        $cartItems = $cartService->getCartItems();
        if (empty($cartItems)) {
            $this->addFlash('warning', 'Votre panier est vide');
            return $this->redirectToRoute('app_cart');
        }

        $subtotal = $cartService->getSubtotal();
        $shippingCost = $subtotal >= self::SHIPPING_FREE_THRESHOLD ? 0 : self::SHIPPING_COST;
        $total = $subtotal + $shippingCost;

        $order = new Order();
        $order->setUser($this->getUser());
        $order->setSubtotal((string) round($subtotal, 2));
        $order->setShippingCost((string) round($shippingCost, 2));
        $order->setTotal((string) round($total, 2));
        $order->setStatus(Order::STATUS_PENDING);
        $order->setCreatedAt(new \DateTimeImmutable());

        foreach ($cartItems as $item) {
            $orderItem = new OrderItem();
            $orderItem->setProduct($item['product']);
            $orderItem->setQuantity($item['quantity']);
            $orderItem->setUnitPrice((string) $item['product']->getPrice());
            $order->addOrderItem($orderItem);
        }

        $entityManager->persist($order);
        $entityManager->flush();

        try {
            $baseUrl = rtrim($this->appUrl, '/');
            $successUrl = $baseUrl . $this->generateUrl('app_checkout_stripe_success') . '?session_id={CHECKOUT_SESSION_ID}';
            $cancelUrl = $baseUrl . $this->generateUrl('app_checkout_stripe_cancel');

            $session = $stripeService->createCheckoutSession($cartItems, $subtotal, $shippingCost, $total, $order->getId(), $successUrl, $cancelUrl);

            $order->setStripeSessionId($session->id);
            $entityManager->flush();

            return $this->redirect($session->url);
        } catch (\Throwable $e) {
            $entityManager->remove($order);
            $entityManager->flush();
            $this->addFlash('danger', 'Erreur lors de la création du paiement : ' . $e->getMessage());
            return $this->redirectToRoute('app_checkout');
        }
    }

    #[Route('/stripe/success', name: 'app_checkout_stripe_success', methods: ['GET'])]
    public function stripeSuccess(Request $request, OrderRepository $orderRepository, CartService $cartService, EntityManagerInterface $entityManager): Response
    {
        $sessionId = $request->query->get('session_id');
        if (!$sessionId) {
            $this->addFlash('warning', 'Session de paiement invalide');
            return $this->redirectToRoute('app_cart');
        }

        $order = $orderRepository->findOneBy(['stripeSessionId' => $sessionId]);
        if (!$order || $order->getUser() !== $this->getUser()) {
            $this->addFlash('warning', 'Commande non trouvée');
            return $this->redirectToRoute('app_home');
        }

        if ($order->getStatus() === Order::STATUS_PENDING) {
            $order->setStatus(Order::STATUS_PAID);
            foreach ($order->getOrderItems() as $orderItem) {
                $product = $orderItem->getProduct();
                $product->setStock($product->getStock() - $orderItem->getQuantity());
            }
            $entityManager->flush();
            $cartService->clear();
        }

        $this->addFlash('success', 'Paiement réussi ! Merci pour votre commande.');

        return $this->redirectToRoute('app_order_show', ['id' => $order->getId()]);
    }

    #[Route('/stripe/cancel', name: 'app_checkout_stripe_cancel', methods: ['GET'])]
    public function stripeCancel(): Response
    {
        $this->addFlash('info', 'Paiement annulé. Votre panier est conservé.');

        return $this->redirectToRoute('app_cart');
    }
}
