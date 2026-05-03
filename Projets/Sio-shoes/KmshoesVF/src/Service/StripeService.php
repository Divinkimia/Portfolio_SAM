<?php

namespace App\Service;

use Stripe\Checkout\Session;
use Stripe\Stripe;
use Stripe\Exception\ApiErrorException;

class StripeService
{
    public function __construct(
        private string $stripeSecretKey,
        private string $appUrl
    ) {
        Stripe::setApiKey($stripeSecretKey);
    }

    /**
     * Crée une session Stripe Checkout pour une commande.
     *
     * @param array<int, array{product: \App\Entity\Product, quantity: int}> $cartItems
     *
     * @throws ApiErrorException
     */
    public function createCheckoutSession(
        array $cartItems,
        float $subtotal,
        float $shippingCost,
        float $total,
        int $orderId,
        string $successUrl,
        string $cancelUrl
    ): Session {
        $lineItems = [];

        foreach ($cartItems as $item) {
            $product = $item['product'];
            $price = (float) $product->getPrice();
            $quantity = $item['quantity'];

            $lineItems[] = [
                'price_data' => [
                    'currency' => 'eur',
                    'product_data' => [
                        'name' => $product->getName(),
                        'description' => $product->getDescription() ?: null,
                        'images' => $product->getImage()
                            ? [$this->appUrl . '/uploads/images/' . $product->getImage()]
                            : [],
                    ],
                    'unit_amount' => (int) round($price * 100), // Stripe utilise les centimes
                ],
                'quantity' => $quantity,
            ];
        }

        // Ajouter les frais de port si > 0
        if ($shippingCost > 0) {
            $lineItems[] = [
                'price_data' => [
                    'currency' => 'eur',
                    'product_data' => [
                        'name' => 'Frais de port',
                    ],
                    'unit_amount' => (int) round($shippingCost * 100),
                ],
                'quantity' => 1,
            ];
        }

        return Session::create([
            'payment_method_types' => ['card'],
            'line_items' => $lineItems,
            'mode' => 'payment',
            'success_url' => $successUrl,
            'cancel_url' => $cancelUrl,
            'client_reference_id' => (string) $orderId,
            'locale' => 'fr',
        ]);
    }

    /**
     * Récupère une session Stripe par son ID.
     *
     * @throws ApiErrorException
     */
    public function retrieveSession(string $sessionId): Session
    {
        return Session::retrieve($sessionId);
    }
}
