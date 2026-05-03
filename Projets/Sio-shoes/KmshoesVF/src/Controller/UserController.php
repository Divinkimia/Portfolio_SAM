<?php

namespace App\Controller;

use App\Form\ChangePasswordType;
use App\Repository\UserRepository;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;

final class UserController extends AbstractController
{
    #[Route('/admin/user', name: 'app_user')]
    public function index(UserRepository $userRepository): Response
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $users = $userRepository->findAll();
        return $this->render('user/index.html.twig', [
            'users' => $users
        ]);
    }

    #[Route('/admin/user/{id}/add/editor', name: 'app_user_add_editor_role')]
    public function ediorRoleAdd(User $user, EntityManagerInterface $entityManager ): Response
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $user->setRoles(["ROLE_EDITOR", "ROLE_USER"]);
        $entityManager->flush();

        $this->addFlash('success', 'Le role éditeur a été ajouté à l\'utilisateur');
        return $this->redirectToRoute('app_user');
    }


    #[Route('/admin/user/{id}/remove/editor', name: 'app_user_remove_editor_role')]
    public function ediorRoleRemove(User $user, EntityManagerInterface $entityManager ): Response
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $user->setRoles(['ROLE_USER']);
        $entityManager->flush();

        $this->addFlash('danger', 'Le role éditeur a été retiré à l\'utilisateur');
        return $this->redirectToRoute('app_user');
    }


    #[Route('/admin/user/{id}/delete', name: 'app_user_delete')]
    public function ediorRoleDelete(User $user, EntityManagerInterface $entityManager ): Response
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $entityManager->remove($user);
        $entityManager->flush();

        $this->addFlash('danger', 'L\'utilisateur a été supprimé');
        return $this->redirectToRoute('app_user');
    }

    #[Route('/admin/change-password', name: 'app_admin_change_password', methods: ['GET', 'POST'])]
    public function changePassword(Request $request, UserPasswordHasherInterface $passwordHasher, EntityManagerInterface $entityManager): Response
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $user = $this->getUser();
        if (!$user instanceof User) {
            return $this->redirectToRoute('app_home');
        }

        $form = $this->createForm(ChangePasswordType::class);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $plainPassword = $form->get('plainPassword')->getData();
            $user->setPassword($passwordHasher->hashPassword($user, $plainPassword));
            $entityManager->flush();

            $this->addFlash('success', 'Votre mot de passe a été modifié avec succès.');
            return $this->redirectToRoute('app_user');
        }

        return $this->render('user/change_password.html.twig', [
            'form' => $form,
        ]);
    }
}
