<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2023 (original work) Open Assessment Technologies SA (under the project TAO-PRODUCT);
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

declare(strict_types=1);

namespace oat\taoTestPreviewUILoader\scripts\install;

use oat\oatbox\AbstractRegistry;
use oat\oatbox\reporting\Report;
use oat\oatbox\extension\InstallAction;
use oat\tao\model\ClientLibConfigRegistry;

class RegisterItemRunnerConfig extends InstallAction
{
    private const MODULE_CONFIG_ID = 'taoTestPreviewUILoader/previewer/runner/config/itemRunnerConfig';
    private static $defaultModuleConfig = [
        "elements" => [
            "HottextInteraction" => [
                "qtiClassesOverride" => [
                    "tao-control-styling-hidden"
                ]
            ],
            "HotspotInteraction" => [
                "qtiClassesOverride" => [
                    "qti-unselected-hidden"
                ]
            ],
            "GraphicGapMatchInteraction" => [
                "qtiClassesOverride" => [
                    "qti-unselected-hidden"
                ]
            ],
            "Include" => [
                "qtiClassesOverride" => [
                    "tao-immediate-scroll"
                ]
            ],
            "ExtendedTextInteraction" => [
                "propertyOverride" => [
                    "dataAttrs" => [
                        "data-image-upload" => true,
                        "data-word-count" => true
                    ],
                    "uploadServiceType" => "sandbox"
                ]
            ],
            "UploadInteraction" => [
                "propertyOverride" => [
                    "maxSize" => 500000000,
                    "timeout" => 1800000
                ]
            ]
        ]
    ];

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
        if (isset($config[self::MODULE_CONFIG_ID]['elements'])
            && is_array($config[self::MODULE_CONFIG_ID]['elements'])) {
            foreach ($config[self::MODULE_CONFIG_ID]['elements'] as $elementName => $elementConfig) {
                if (isset($elementConfig['qtiClassesOverride']) && is_array($elementConfig['qtiClassesOverride'])) {
                    // Merge the existing classes with the default ones
                    $mergedClasses = array_merge(
                        $elementConfig['qtiClassesOverride'],
                        self::$defaultModuleConfig['elements'][$elementName]['qtiClassesOverride']
                    );

                    // Remove duplicates
                    $mergedClasses = array_unique($mergedClasses);

                    // Update the configuration
                    self::$defaultModuleConfig['elements'][$elementName]['qtiClassesOverride'] = $mergedClasses;
                }
            }
        }

        $this->clientLibConfigRegistry->register(self::MODULE_CONFIG_ID, self::$defaultModuleConfig);

        return Report::createSuccess(
            "Item Runner Config has been registered for Test Previewer UI Loader.\n" . json_encode(
                self::$defaultModuleConfig,
                JSON_PRETTY_PRINT
            )
        );
    }
}
