<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2020 (original work) Open Assessment Technologies SA;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

declare(strict_types=1);

namespace oat\taoTestPreviewUILoader\scripts\install;

use common_report_Report as Report;
use oat\oatbox\extension\InstallAction;
use common_ext_ExtensionsManager as ExtensionsManager;

/**
 * Class SetupProviders
 *
 * @package oat\taoTestPreviewUILoader\scripts\install
 */
class SetupProviders extends InstallAction
{
    public function __invoke($params = [])
    {
        /** @var ExtensionsManager $extensionManager */
        $extensionManager = $this->getServiceLocator()->get(ExtensionsManager::SERVICE_ID);
        $extension        = $extensionManager->getExtensionById('tao');

        $config = $extension->getConfig('client_lib_config_registry');

        // test preview providers
        $config['taoTests/controller/tests/action'] = [
            'provider' => 'qtiTestNUI',
        ];
        $config['taoQtiTest/controller/creator/creator'] = [
            'provider' => 'qtiTestNUI',
        ];
        // item preview providers
        $config['taoItems/controller/items/action'] = [
            'provider' => 'qtiItemNUI',
        ];
        $config['taoQtiItem/qtiCreator/plugins/menu/preview'] = [
            'provider' => 'qtiItemNUI',
        ];

        /** @noinspection PhpUnhandledExceptionInspection */
        $extension->setConfig('client_lib_config_registry', $config);

        return Report::createSuccess(
            "Registered the following client library configuration.\n" . json_encode($config, JSON_PRETTY_PRINT)
        );
    }
}
