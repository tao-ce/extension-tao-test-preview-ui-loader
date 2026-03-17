<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

declare(strict_types=1);

namespace oat\taoTestPreviewUILoader\migrations;

use common_report_Report as Report;
use Doctrine\DBAL\Schema\Schema;
use oat\oatbox\action\Action;
use oat\tao\scripts\tools\migrations\AbstractMigration;
use oat\taoTestPreviewUILoader\scripts\install\RegisterTestPreviewer;
use oat\taoTestPreviewUILoader\scripts\install\SetupProviders;
use oat\taoTestPreviewUILoader\scripts\install\RegisterClientLibs;
use oat\taoTests\models\preview\TestPreviewerRegistryServiceInterface;
use common_ext_ExtensionsManager as ExtensionsManager;
use oat\tao\model\ClientLibRegistry;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version202009161258206775_taoTestPreviewUILoader extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Register Test Preview with new UI, set up providers and client libs';
    }

    public function up(Schema $schema): void
    {
        $this->runAction(new RegisterTestPreviewer());
        $this->runAction(new SetupProviders());
        $this->runAction(new RegisterClientLibs());
    }

    public function down(Schema $schema): void
    {
        /** @var TestPreviewerRegistryServiceInterface $testPreviewerService */
        $testPreviewerService = $this->getServiceLocator()->get(TestPreviewerRegistryServiceInterface::SERVICE_ID);

        if ($testPreviewerService->unregisterAdapter(RegisterTestPreviewer::MODULE)) {
            $this->addReport(Report::createSuccess('Unregistered ' . RegisterTestPreviewer::MODULE));
        } else {
            $this->addReport(Report::createFailure('Failed to unregister ' . RegisterTestPreviewer::MODULE));
        }

        $extensionManager = $this->getServiceLocator()->get(ExtensionsManager::SERVICE_ID);

        $extension = $extensionManager->getExtensionById('tao');

        $config = $extension->getConfig('client_lib_config_registry');

        $config['taoTests/controller/tests/action'] = [
            'provider' => 'qtiTest',
        ];
        $config['taoQtiTest/controller/creator/creator'] = [
            'provider' => 'qtiTest',
        ];
        $extension->setConfig('client_lib_config_registry', $config);

        $this->addReport(
            Report::createSuccess(
                'Registered the following client library configuration.\n' . json_encode($config, JSON_PRETTY_PRINT)
            )
        );

        $clientLibRegistry = ClientLibRegistry::getRegistry();
        $clientLibRegistry->remove(RegisterClientLibs::LIBRARY_ID);

        $this->addReport(
            Report::createSuccess(
                sprintf(
                    'Unregistered %s library and %s CSS.',
                    RegisterClientLibs::LIBRARY_ID
                )
            )
        );
    }
}
