<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2020 (original work) Open Assessment Technologies SA (under the project TAO-PRODUCT);
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

declare(strict_types=1);

namespace oat\taoTestPreviewUILoader\scripts\install;

use common_report_Report as Report;
use oat\oatbox\extension\InstallAction;
use oat\tao\model\modules\DynamicModule;
use oat\taoItems\model\preview\ItemPreviewerRegistryServiceInterface;

/**
 * Class RegisterItemPreviewer
 *
 * @package oat\taoTestPreviewUILoader\scripts\install
 */
class RegisterItemPreviewer extends InstallAction
{
    public const MODULE = 'taoTestPreviewUILoader/previewer/adapter/qtiItemNUI';

    public function __invoke($params = []): Report
    {
        /** @var ItemPreviewerRegistryServiceInterface $itemPreviewerService */
        $itemPreviewerService = $this->getServiceLocator()->get(ItemPreviewerRegistryServiceInterface::SERVICE_ID);

        /** @noinspection PhpUnhandledExceptionInspection */
        $module = DynamicModule::fromArray(
            [
                'id'          => 'qtiItemNUI',
                'module'      => self::MODULE,
                'bundle'      => 'taoTestPreviewUILoader/loader/testPreviewUILoader.min',
                'position'    => null,
                'name'        => 'Item Previewer UI Loader',
                'description' => 'Support UI for the item previewer',
                'category'    => 'previewer',
                'active'      => true,
                'tags'        => [
                    'core',
                    'previewer',
                ],
            ]
        );

        $itemPreviewerService->registerAdapter($module);

        return Report::createSuccess(
            "Item Previewer UI Loader is registered with the following configuration.\n" . json_encode(
                $module,
                JSON_PRETTY_PRINT
            )
        );
    }
}
