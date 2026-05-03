<?php

namespace App\Command;

use Doctrine\DBAL\Connection;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\HttpKernel\KernelInterface;

#[AsCommand(
    name: 'app:import-demo-data',
    description: 'Importe les données de démo (catégories, sous-catégories, produits) depuis 4 - Symfony/BDD/',
)]
class ImportDemoDataCommand extends Command
{
    public function __construct(
        private Connection $connection,
        private KernelInterface $kernel
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this->addOption('with-images', null, InputOption::VALUE_NONE, 'Extraire aussi les images depuis 4 - Symfony/images.zip');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $projectDir = $this->kernel->getProjectDir();
        $bddDir = $projectDir . '/4 - Symfony/BDD';

        if (!is_dir($bddDir)) {
            $io->error("Le dossier {$bddDir} n'existe pas.");
            return Command::FAILURE;
        }

        $io->title('Import des données de démo');

        try {
            $this->connection->executeStatement('SET FOREIGN_KEY_CHECKS = 0');

            // Ordre de suppression (respect des clés étrangères)
            $tablesToTruncate = ['add_product_history', 'order_item', 'product_sub_category', 'product', 'sub_category', 'category'];
            foreach ($tablesToTruncate as $table) {
                try {
                    $this->connection->executeStatement("TRUNCATE TABLE `{$table}`");
                    $io->text("  Table {$table} vidée.");
                } catch (\Throwable $e) {
                    $io->warning("  Table {$table}: " . $e->getMessage());
                }
            }

            $this->connection->executeStatement('SET FOREIGN_KEY_CHECKS = 1');

            // Import dans l'ordre
            $files = ['category.sql', 'sub_category.sql', 'product.sql', 'product_sub_category.sql'];
            foreach ($files as $file) {
                $path = $bddDir . '/' . $file;
                if (!file_exists($path)) {
                    $io->warning("Fichier non trouvé: {$file}");
                    continue;
                }
                $this->executeInsertStatements($path);
                $io->success("  {$file} importé.");
            }

            if ($input->getOption('with-images')) {
                $this->extractImages($projectDir, $io);
            }

            $io->success('Import terminé avec succès.');
        } catch (\Throwable $e) {
            $this->connection->executeStatement('SET FOREIGN_KEY_CHECKS = 1');
            $io->error('Erreur: ' . $e->getMessage());
            return Command::FAILURE;
        }

        return Command::SUCCESS;
    }

    private function executeInsertStatements(string $filePath): void
    {
        $content = file_get_contents($filePath);
        $statements = $this->extractInsertStatements($content);

        foreach ($statements as $sql) {
            if (trim($sql)) {
                $this->connection->executeStatement($sql);
            }
        }
    }

    /**
     * @return string[]
     */
    private function extractInsertStatements(string $content): array
    {
        $statements = [];
        $offset = 0;

        while (($pos = stripos($content, 'INSERT INTO', $offset)) !== false) {
            $endPos = strpos($content, ');', $pos);
            if ($endPos === false) {
                break;
            }
            $endPos += 2;
            $sql = substr($content, $pos, $endPos - $pos);
            $statements[] = trim($sql);
            $offset = $endPos;
        }

        return $statements;
    }

    private function extractImages(string $projectDir, SymfonyStyle $io): void
    {
        $zipPath = $projectDir . '/4 - Symfony/images.zip';
        $targetDir = $projectDir . '/public/uploads/images';

        if (!file_exists($zipPath)) {
            $io->warning('Fichier images.zip non trouvé.');
            return;
        }

        $zip = new \ZipArchive();
        if (!$zip->open($zipPath)) {
            $io->warning('Impossible d\'ouvrir images.zip');
            return;
        }

        if (!is_dir($targetDir)) {
            mkdir($targetDir, 0755, true);
        }

        $count = 0;
        for ($i = 0; $i < $zip->numFiles; $i++) {
            $filename = $zip->getNameIndex($i);
            $ext = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
            if (in_array($ext, ['jpg', 'jpeg', 'png'])) {
                $basename = basename($filename);
                $zip->extractTo($targetDir, $filename);
                $extractedPath = $targetDir . '/' . $filename;
                if (file_exists($extractedPath) && $filename !== $basename) {
                    rename($extractedPath, $targetDir . '/' . $basename);
                    $subdir = $targetDir . '/' . dirname($filename);
                    if (is_dir($subdir)) {
                        @rmdir($subdir);
                    }
                }
                $count++;
            }
        }
        $zip->close();

        $io->success("  {$count} images extraites vers public/uploads/images/");
    }
}
