<?php

namespace App\Controller;

use App\Service\CartService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/cart')]
final class CartController extends AbstractController
{
    #[Route(name: 'app_cart', methods: ['GET'])]
    public function index(CartService $cartService): Response
    {
        return $this->render('cart/index.html.twig', [
            'cartItems' => $cartService->getCartItems(),
            'subtotal' => $cartService->getSubtotal(),
        ]);
    }

    #[Route('/add/{id}', name: 'app_cart_add', methods: ['GET', 'POST'])]
    public function add(int $id, CartService $cartService, Request $request): Response
    {
        $quantity = (int) $request->query->get('qty', 1);
        $cartService->add($id, max(1, $quantity));

        $this->addFlash('success', 'Produit ajouté au panier');

        $referer = $request->headers->get('referer', $this->generateUrl('app_home'));
        return $this->redirect($referer);
    }

    #[Route('/update/{id}', name: 'app_cart_update', methods: ['POST'])]
    public function update(int $id, CartService $cartService, Request $request): Response
    {
        $quantity = (int) $request->request->get('quantity', 0);
        $cartService->update($id, $quantity);

        $this->addFlash('success', 'Panier mis à jour');

        return $this->redirectToRoute('app_cart');
    }

    #[Route('/remove/{id}', name: 'app_cart_remove', methods: ['POST'])]
    public function remove(int $id, CartService $cartService, Request $request): Response
    {
        if ($this->isCsrfTokenValid('cart_remove' . $id, $request->request->getString('_token'))) {
            $cartService->remove($id);
            $this->addFlash('success', 'Produit retiré du panier');
        }

        return $this->redirectToRoute('app_cart');
    }

    #[Route('/clear', name: 'app_cart_clear', methods: ['POST'])]
    public function clear(CartService $cartService, Request $request): Response
    {
        if ($this->isCsrfTokenValid('cart_clear', $request->request->getString('_token'))) {
            $cartService->clear();
            $this->addFlash('success', 'Panier vidé');
        }

        return $this->redirectToRoute('app_cart');
    }
}
