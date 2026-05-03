<?php

namespace App\Twig;

use App\Repository\CategoryRepository;
use App\Service\CartService;
use Twig\Extension\AbstractExtension;
use Twig\Extension\GlobalsInterface;

class AppExtension extends AbstractExtension implements GlobalsInterface
{
    public function __construct(
        private CategoryRepository $categoryRepository,
        private CartService $cartService
    ) {
    }

    public function getGlobals(): array
    {
        return [
            'categories' => $this->categoryRepository->findAllWithSubCategories(),
            'cart_count' => $this->cartService->getCartCount(),
        ];
    }
}
