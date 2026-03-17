<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

declare(strict_types=1);

namespace oat\taoTestPreviewUILoader\migrations;

use Doctrine\DBAL\Schema\Schema;
use oat\tao\scripts\tools\migrations\AbstractMigration;
use common_report_Report as Report;
use oat\tao\model\asset\AssetService;
use oat\tao\model\ClientLibRegistry;

final class Version202204131445136775_taoTestPreviewUILoader extends AbstractMigration
{
    public const LOCALES_ID = 'taoTestPreviewUILoader/taoQtiNuiLocales';

    public function getDescription(): string
    {
        return 'Register path for Test Preview new UI locales';
    }

    public function up(Schema $schema): void
    {
        /** @var AssetService $assetService */
        $assetService = $this->getServiceLocator()->get(AssetService::SERVICE_ID);
        $jsBaseWww = $assetService->getJsBaseWww('taoTestPreviewUILoader');
        $taoTestRunnerNpmLocales = "{$jsBaseWww}node_modules/@oat-sa-private/tao-test-runner-qtinui/locale";

        $clientLibRegistry = ClientLibRegistry::getRegistry();
        $clientLibRegistry->register(self::LOCALES_ID, $taoTestRunnerNpmLocales);

        $this->addReport(
            Report::createSuccess('Registered ' . self::LOCALES_ID . ' path.')
        );
    }

    public function down(Schema $schema): void
    {
        $clientLibRegistry = ClientLibRegistry::getRegistry();
        $clientLibRegistry->remove(self::LOCALES_ID);

        $this->addReport(
            Report::createSuccess('Unregistered ' . self::LOCALES_ID . ' path.')
        );
    }
}
