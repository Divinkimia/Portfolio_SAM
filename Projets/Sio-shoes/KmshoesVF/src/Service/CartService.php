<?php

namespace App\Service;

use App\Repository\ProductRepository;
use Symfony\Component\HttpFoundation\RequestStack;

class CartService
{
    private const CART_SESSION_KEY = 'cart';

    public function __construct(
        private RequestStack $requestStack,
        private ProductRepository $productRepository
    ) {
    }

    public function add(int $productId, int $quantity = 1): void
    {
        $cart = $this->getCart();
        $cart[$productId] = ($cart[$productId] ?? 0) + $quantity;
        $this->saveCart($cart);
    }

    public function remove(int $productId): void
    {
        $cart = $this->getCart();
        unset($cart[$productId]);
        $this->saveCart($cart);
    }

    public function update(int $productId, int $quantity): void
    {
        $cart = $this->getCart();
        if ($quantity <= 0) {
            unset($cart[$productId]);
        } else {
            $cart[$productId] = $quantity;
        }
        $this->saveCart($cart);
    }

    public function clear(): void
    {
        $this->saveCart([]);
    }

    /**
     * @return array<int, int> productId => quantity
     */
    public function getCart(): array
    {
        return $this->requestStack->getSession()->get(self::CART_SESSION_KEY, []);
    }

    /**
     * @param array<int, int> $cart
     */
    private function saveCart(array $cart): void
    {
        $this->requestStack->getSession()->set(self::CART_SESSION_KEY, $cart);
    }

    public function getCartCount(): int
    {
        return array_sum($this->getCart());
    }

    /**
     * @return array<array{product: \App\Entity\Product, quantity: int}>
     */
    public function getCartItems(): array
    {
        $cart = $this->getCart();
        $items = [];

        foreach ($cart as $productId => $quantity) {
            $product = $this->productRepository->find($productId);
            if ($product && $product->getStock() > 0) {
                $items[] = [
                    'product' => $product,
                    'quantity' => min($quantity, $product->getStock()),
                ];
            }
        }

        return $items;
    }

    public function getSubtotal(): float
    {
        $total = 0;
        foreach ($this->getCartItems() as $item) {
            $total += (float) $item['product']->getPrice() * $item['quantity'];
        }
        return $total;
    }
}
