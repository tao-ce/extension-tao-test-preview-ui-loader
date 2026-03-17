<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

declare(strict_types=1);

namespace oat\taoTestPreviewUILoader\migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\Exception\IrreversibleMigration;
use oat\tao\scripts\tools\migrations\AbstractMigration;
use oat\taoTestPreviewUILoader\scripts\install\RegisterEnableTooltips;

/**
 * Auto-generated Migration: Please modify to your needs!
 *
 * phpcs:disable Squiz.Classes.ValidClassName
 */
final class Version202408141417506775_taoTestPreviewUILoader extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Enables tooltips by setting hideTooltips itemRunner option to false';
    }

    public function up(Schema $schema): void
    {        
        $this->addReport(
            $this->propagate(new RegisterEnableTooltips())([])
        );
    }

    public function down(Schema $schema): void
    {
        throw new IrreversibleMigration(
            'To reverse the migration, revert hideTooltips in taoTestPreviewUILoader/previewer/runner/config/itemRunnerConfig/options'
        );   
    }
}
