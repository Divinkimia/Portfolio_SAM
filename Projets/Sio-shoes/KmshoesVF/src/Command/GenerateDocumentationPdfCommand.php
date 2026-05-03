<?php

namespace App\Command;

use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Twig\Environment;

#[AsCommand(
    name: 'app:generate-documentation-pdf',
    description: 'Génère la documentation du projet Kim-Shoes au format PDF',
)]
class GenerateDocumentationPdfCommand extends Command
{
    public function __construct(
        #[Autowire('%kernel.project_dir%')]
        private string $projectDir,
        private Environment $twig,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        $html = $this->twig->render('documentation/pdf.html.twig');
        $outputPath = $this->projectDir . '/DOCUMENTATION.pdf';

        try {
            $dompdf = new \Dompdf\Dompdf();
            $dompdf->getOptions()->set('isHtml5ParserEnabled', true);
            $dompdf->getOptions()->set('isRemoteEnabled', false);
            $dompdf->loadHtml($html);
            $dompdf->setPaper('A4', 'portrait');
            $dompdf->render();
            file_put_contents($outputPath, $dompdf->output());

            $io->success(sprintf('Documentation PDF générée : %s', $outputPath));
            return Command::SUCCESS;
        } catch (\Throwable $e) {
            $io->error('Erreur lors de la génération du PDF : ' . $e->getMessage());
            return Command::FAILURE;
        }
    }
}
