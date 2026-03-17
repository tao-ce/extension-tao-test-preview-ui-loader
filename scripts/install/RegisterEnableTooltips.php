<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2024 Open Assessment Technologies SA ;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

declare(strict_types=1);

namespace oat\taoTestPreviewUILoader\scripts\install;

use oat\oatbox\AbstractRegistry;
use oat\oatbox\reporting\Report;
use oat\oatbox\extension\InstallAction;
use oat\tao\model\ClientLibConfigRegistry;

class RegisterEnableTooltips extends InstallAction
{
    private const MODULE_CONFIG_ID = 'taoTestPreviewUILoader/previewer/runner/config/itemRunnerConfig';

    protected AbstractRegistry $clientLibConfigRegistry;

    public function __construct()
    {
        $this->setClientLibConfigRegistry(ClientLibConfigRegistry::getRegistry());
    }

    public function setClientLibConfigRegistry(AbstractRegistry $clientLibConfigRegistry): void
    {
        $this->clientLibConfigRegistry = $clientLibConfigRegistry;
    }

    public function __invoke($params = []): Report
    {
        $registry = $this->getServiceManager()->get('tao/client_lib_config_registry');
        $config = $registry->getOption('config');
        $existingConfig = $config[self::MODULE_CONFIG_ID];
        if (isset($existingConfig['options'])) {
            $existingConfig['options']['hideTooltips'] = false;
        }else{
            $existingConfig['options'] = ['hideTooltips' => false];
        }

        $this->clientLibConfigRegistry->register(self::MODULE_CONFIG_ID, $existingConfig);

        return Report::createSuccess(
            "Tooltips been enabled for Test Previewer UI Loader.\n" . json_encode(
                $existingConfig,
                JSON_PRETTY_PRINT
            )
        );
    }
}
