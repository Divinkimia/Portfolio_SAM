<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use App\Repository\ProductRepository;
use App\Repository\CategoryRepository;
use App\Repository\SubCategoryRepository;
use App\Entity\Product;
use Doctrine\ORM\EntityManagerInterface;
use Knp\Component\Pager\PaginatorInterface;

final class HomeController extends AbstractController
{
    #[Route('/', name: 'app_home', methods: ['GET'])]
    public function index(ProductRepository $productRepository, CategoryRepository $categoryRepository, Request $request, PaginatorInterface $paginator): Response
    {
        $data = $productRepository->findBy([], ['name' => 'ASC']);
        $products = $paginator->paginate(
            $data,
            $request->query->getInt('page', 1),
            12
        );

        $hotRightNow = $productRepository->findMostViewed(6);
        $hotProductIds = array_map(fn ($p) => $p->getId(), $hotRightNow);

        return $this->render('home/index.html.twig', [
            'products' => $products,
            'categories' => $categoryRepository->findAll(),
            'justDropped' => $productRepository->findNewest(8),
            'hotRightNow' => $hotRightNow,
            'hotProductIds' => $hotProductIds,
        ]);
    }

    #[Route('/home/product/{id}/show', name: 'app_home_product_show', methods: ['GET'])]
    public function show(Product $product, ProductRepository $productRepository, CategoryRepository $categoryRepository, EntityManagerInterface $em): Response
    {
        $product->incrementViewCount();
        $em->flush();

        $lastProducts = $productRepository->findBy([], ['id' => 'DESC'], limit: 5);

        return $this->render('home/show.html.twig', [
            'product' => $product,
            'products' => $lastProducts,
            'categories' => $categoryRepository->findAll(),
        ]);
    }


    #[Route('/home/product/category/{id}/filter', name: 'app_home_product_filter_by_category', methods: ['GET'])]
    public function filterByCategory(int $id, ProductRepository $productRepository, CategoryRepository $categoryRepository, Request $request, PaginatorInterface $paginator): Response
    {
        $category = $categoryRepository->find($id);
        if (!$category) {
            throw $this->createNotFoundException('Catégorie non trouvée');
        }
        $productsData = $productRepository->findByCategory($id);
        $products = $paginator->paginate(
            $productsData,
            $request->query->getInt('page', 1),
            12
        );
        return $this->render('home/filter.html.twig', [
            'products' => $products,
            'categories' => $categoryRepository->findAll(),
            'category' => $category,
            'subCategory' => null,
        ]);
    }

    #[Route('/home/product/subcategory/{id}/filter', name: 'app_home_product_filter', methods:['GET'])]
public function filter($id, CategoryRepository $categoryRepository, SubCategoryRepository $subCategoryRepository, Request $request,PaginatorInterface $paginator): Response
{
    
    $subCategory = $subCategoryRepository->find($id);
    
    if (!$subCategory) {
        throw $this->createNotFoundException('Sous-catégorie non trouvée');
    }
    
    $category = $subCategory->getCategory();

    
    $productsData = $subCategory->getProducts(); 

   
    $products = $paginator->paginate(
        $productsData,                    
        $request->query->getInt('page', 1), 
        12                                
    );

    return $this->render('home/filter.html.twig', [
        'products' => $products,                 
        'categories' => $categoryRepository->findAll(),
        'category' => $category,
        'subCategory' => $subCategory,
    ]);
}

    #[Route('/search', name: 'app_home_search', methods: ['GET'])]
    public function search(Request $request, ProductRepository $productRepository, CategoryRepository $categoryRepository, PaginatorInterface $paginator): Response
    {
        $query = trim((string) $request->query->get('q', ''));
        $products = $paginator->paginate(
            $productRepository->searchByName($query),
            $request->query->getInt('page', 1),
            12
        );

        return $this->render('home/search.html.twig', [
            'products' => $products,
            'categories' => $categoryRepository->findAll(),
            'searchQuery' => $query,
        ]);
    }
}
