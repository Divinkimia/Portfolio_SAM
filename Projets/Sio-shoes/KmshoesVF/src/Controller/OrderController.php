<?php

namespace App\Controller;

use App\Entity\Order;
use App\Repository\OrderRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class OrderController extends AbstractController
{
    #[Route('/order/{id}', name: 'app_order_show', methods: ['GET'])]
    public function show(Order $order): Response
    {
        if ($this->getUser() !== $order->getUser() && !$this->isGranted('ROLE_ADMIN')) {
            throw $this->createAccessDeniedException();
        }

        return $this->render('order/show.html.twig', [
            'order' => $order,
        ]);
    }

    #[Route('/admin/order', name: 'app_order_index', methods: ['GET'])]
    public function index(OrderRepository $orderRepository): Response
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $orders = $orderRepository->findBy([], ['createdAt' => 'DESC']);

        return $this->render('order/index.html.twig', [
            'orders' => $orders,
        ]);
    }

    #[Route('/admin/order/{id}', name: 'app_order_admin_show', methods: ['GET'])]
    public function adminShow(Order $order): Response
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        return $this->render('order/show.html.twig', [
            'order' => $order,
        ]);
    }

    #[Route('/admin/order/{id}/status', name: 'app_order_update_status', methods: ['POST'])]
    public function updateStatus(Order $order, EntityManagerInterface $entityManager, Request $request): Response
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $status = $request->request->get('status');
        if (in_array($status, [Order::STATUS_PENDING, Order::STATUS_PAID, Order::STATUS_SHIPPED, Order::STATUS_DELIVERED, Order::STATUS_CANCELLED], true)) {
            $order->setStatus($status);
            $entityManager->flush();
            $this->addFlash('success', 'Statut de la commande mis à jour');
        }

        return $this->redirectToRoute('app_order_admin_show', ['id' => $order->getId()]);
    }

    #[Route('/admin/order/{id}/invoice', name: 'app_order_invoice', methods: ['GET'])]
    public function invoice(Order $order): Response
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        return $this->render('order/invoice.html.twig', [
            'order' => $order,
        ]);
    }
}
