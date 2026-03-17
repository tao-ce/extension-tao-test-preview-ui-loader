<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

declare(strict_types=1);

namespace oat\taoTestPreviewUILoader\migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\Exception\IrreversibleMigration;
use oat\tao\scripts\tools\migrations\AbstractMigration;
use oat\taoTestPreviewUILoader\scripts\install\RegisterItemRunnerConfig;

final class Version202305101445136775_taoTestPreviewUILoader extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Register itemRunnerConfig';
    }

    public function up(Schema $schema): void
    {
        $this->addReport(
            $this->propagate(new RegisterItemRunnerConfig())([])
        );
    }

    public function down(Schema $schema): void
    {
        throw new IrreversibleMigration(
            'To reverse the migration, revert the default config in views/js/previewer/runner/config/itemRunnerConfig.js'
        );
    }
}
