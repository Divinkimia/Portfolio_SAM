<?php

namespace App\Command;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Question\Question;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Validator\Constraints\Email;
use Symfony\Component\Validator\Constraints\NotBlank;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[AsCommand(
    name: 'app:create-admin',
    description: 'Crée un utilisateur administrateur (identifiants saisis de manière sécurisée, mot de passe hashé en base).',
)]
class CreateAdminUserCommand extends Command
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private UserPasswordHasherInterface $passwordHasher,
        private ValidatorInterface $validator,
        ?string $name = null
    ) {
        parent::__construct($name);
    }

    protected function configure(): void
    {
        $this
            ->addOption('email', null, InputOption::VALUE_REQUIRED, 'Email de l\'administrateur (mode non-interactif)')
            ->addOption('password', null, InputOption::VALUE_REQUIRED, 'Mot de passe (mode non-interactif)')
            ->addOption('from-env', null, InputOption::VALUE_NONE, 'Utiliser les variables d\'environnement ADMIN_EMAIL et ADMIN_PASSWORD')
            ->setHelp(<<<'HELP'
Cette commande crée un administrateur de manière sécurisée :
- Les identifiants sont saisis interactivement (mot de passe masqué)
- Le mot de passe est hashé avant stockage en base (jamais en clair)
- Aucun identifiant n'est stocké dans le code source

En mode non-interactif, définir dans .env.local (non versionné) :
  ADMIN_EMAIL=votre@email.com
  ADMIN_PASSWORD=votre_mot_de_passe
HELP
            );
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        $emailOpt = $input->getOption('email');
        $passwordOpt = $input->getOption('password');

        if ($emailOpt && $passwordOpt) {
            $email = $emailOpt;
            $password = $passwordOpt;
            $firstName = getenv('ADMIN_FIRSTNAME') ?: ($_ENV['ADMIN_FIRSTNAME'] ?? 'Admin');
            $lastName = getenv('ADMIN_LASTNAME') ?: ($_ENV['ADMIN_LASTNAME'] ?? 'Kim Shop');
        } elseif ($input->getOption('from-env') || $input->getOption('no-interaction')) {
            $email = $_ENV['ADMIN_EMAIL'] ?? getenv('ADMIN_EMAIL') ?: '';
            $password = $_ENV['ADMIN_PASSWORD'] ?? getenv('ADMIN_PASSWORD') ?: '';
            $firstName = $_ENV['ADMIN_FIRSTNAME'] ?? getenv('ADMIN_FIRSTNAME') ?: 'Admin';
            $lastName = $_ENV['ADMIN_LASTNAME'] ?? getenv('ADMIN_LASTNAME') ?: 'Kim Shop';

            if (empty($email) || empty($password)) {
                $io->error('En mode non-interactif, utilisez --email et --password ou définissez ADMIN_EMAIL et ADMIN_PASSWORD dans .env.local');
                return Command::FAILURE;
            }
        } else {
            $helper = $this->getHelper('question');

            $emailQuestion = new Question('Email de l\'administrateur : ');
            $emailQuestion->setValidator(function ($value) {
                $errors = $this->validator->validate($value, [new NotBlank(), new Email()]);
                if ($errors->count() > 0) {
                    throw new \RuntimeException((string) $errors);
                }
                return $value;
            });
            $email = $helper->ask($input, $output, $emailQuestion);

            $firstNameQuestion = new Question('Prénom : ', 'Admin');
            $firstName = $helper->ask($input, $output, $firstNameQuestion) ?? 'Admin';

            $lastNameQuestion = new Question('Nom : ', 'Kim Shop');
            $lastName = $helper->ask($input, $output, $lastNameQuestion) ?? 'Kim Shop';

            $passwordQuestion = new Question('Mot de passe : ');
            $passwordQuestion->setHidden(true);
            $passwordQuestion->setHiddenFallback(false);
            $passwordQuestion->setValidator(function ($value) {
                $errors = $this->validator->validate($value, [new NotBlank(), new \Symfony\Component\Validator\Constraints\Length(min: 6, minMessage: 'Le mot de passe doit contenir au moins {{ limit }} caractères.')]);
                if ($errors->count() > 0) {
                    throw new \RuntimeException('Le mot de passe doit contenir au moins 6 caractères.');
                }
                return $value;
            });
            $password = $helper->ask($input, $output, $passwordQuestion);
        }

        $existingUser = $this->entityManager->getRepository(User::class)->findOneBy(['email' => $email]);

        if ($existingUser) {
            $existingUser->setRoles(['ROLE_ADMIN', 'ROLE_EDITOR', 'ROLE_USER']);
            $existingUser->setFirstName($firstName);
            $existingUser->setLastName($lastName);
            $existingUser->setPassword($this->passwordHasher->hashPassword($existingUser, $password));
            $this->entityManager->flush();

            $io->success('L\'utilisateur administrateur existant a été mis à jour.');
        } else {
            $user = new User();
            $user->setEmail($email);
            $user->setFirstName($firstName);
            $user->setLastName($lastName);
            $user->setPassword($this->passwordHasher->hashPassword($user, $password));
            $user->setRoles(['ROLE_ADMIN', 'ROLE_EDITOR', 'ROLE_USER']);

            $this->entityManager->persist($user);
            $this->entityManager->flush();

            $io->success('Utilisateur administrateur créé avec succès.');
        }

        $io->table(
            ['Champ', 'Valeur'],
            [
                ['Email', $email],
                ['Mot de passe', '******** (hashé en base, jamais stocké en clair)'],
                ['URL de connexion', 'http://localhost:8000/login'],
            ]
        );

        $io->note('Le mot de passe est stocké de manière sécurisée (hash bcrypt) dans la base de données.');

        return Command::SUCCESS;
    }
}
