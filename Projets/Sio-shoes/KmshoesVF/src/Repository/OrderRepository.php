<?php

namespace App\Repository;

use App\Entity\Order;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Order>
 */
class OrderRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Order::class);
    }

    /**
     * @return Order[]
     */
    public function findByUser(User $user, string $orderBy = 'createdAt', string $direction = 'DESC'): array
    {
        return $this->createQueryBuilder('o')
            ->where('o.user = :user')
            ->setParameter('user', $user)
            ->orderBy('o.' . $orderBy, $direction)
            ->getQuery()
            ->getResult();
    }

    /**
     * @return Order[]
     */
    public function findAllOrdered(string $orderBy = 'createdAt', string $direction = 'DESC'): array
    {
        return $this->createQueryBuilder('o')
            ->orderBy('o.' . $orderBy, $direction)
            ->getQuery()
            ->getResult();
    }
}
