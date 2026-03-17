<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

declare(strict_types=1);

namespace oat\taoTestPreviewUILoader\migrations;

use common_report_Report as Report;
use Doctrine\DBAL\Schema\Schema;
use oat\tao\scripts\tools\migrations\AbstractMigration;
use oat\taoTestPreviewUILoader\scripts\install\RegisterItemPreviewer;
use oat\taoTestPreviewUILoader\scripts\install\SetupProviders;
use oat\taoItems\model\preview\ItemPreviewerRegistryServiceInterface;
use common_ext_ExtensionsManager as ExtensionsManager;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version202011181717096775_taoTestPreviewUILoader extends AbstractMigration
{

    public function getDescription(): string
    {
        return 'Register Item Preview with new UI, set up providers and client libs';
    }

    public function up(Schema $schema): void
    {
        $this->runAction(new RegisterItemPreviewer());
        $this->runAction(new SetupProviders());
    }

    public function down(Schema $schema): void
    {
        /** @var ItemPreviewerRegistryServiceInterface $itemPreviewerService */
        $itemPreviewerService = $this->getServiceLocator()->get(ItemPreviewerRegistryServiceInterface::SERVICE_ID);

        if ($itemPreviewerService->unregisterAdapter(RegisterItemPreviewer::MODULE)) {
            $this->addReport(Report::createSuccess('Unregistered ' . RegisterItemPreviewer::MODULE));
        } else {
            $this->addReport(Report::createFailure('Failed to unregister ' . RegisterItemPreviewer::MODULE));
        }

        $extensionManager = $this->getServiceLocator()->get(ExtensionsManager::SERVICE_ID);

        $extension = $extensionManager->getExtensionById('tao');

        $config = $extension->getConfig('client_lib_config_registry');

        $config['taoItems/controller/items/action'] = [
            'provider' => 'qtiItem',
        ];
        $config['taoQtiItem/qtiCreator/plugins/menu/preview'] = [
            'provider' => 'qtiItem',
        ];
        $extension->setConfig('client_lib_config_registry', $config);

        $this->addReport(
            Report::createSuccess(
                'Registered the following client library configuration.\n' . json_encode($config, JSON_PRETTY_PRINT)
            )
        );

    }
}
