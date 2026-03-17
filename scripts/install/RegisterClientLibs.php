<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2020 (original work) Open Assessment Technologies SA;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

declare(strict_types=1);

namespace oat\taoTestPreviewUILoader\scripts\install;

use common_exception_Error as Error;
use common_report_Report as Report;
use oat\oatbox\extension\InstallAction;
use oat\tao\model\asset\AssetService;
use oat\tao\model\ClientLibRegistry;

/**
 * Class RegisterClientLibs
 *
 * @package oat\taoTestPreviewUILoader\scripts\install
 */
class RegisterClientLibs extends InstallAction
{
    public const LIBRARY_ID = 'taoTestPreviewUILoader/taoQtiNui';
    public const LOCALES_ID = 'taoTestPreviewUILoader/taoQtiNuiLocales';

    public function __invoke($params = []): Report
    {
        /** @var AssetService $assetService */
        $assetService = $this->getServiceLocator()->get(AssetService::SERVICE_ID);
        $jsBaseWww = $assetService->getJsBaseWww('taoTestPreviewUILoader');
        $taoTestRunnerNpmDist = "{$jsBaseWww}node_modules/@oat-sa-private/tao-test-runner-qtinui/dist/index.amd";
        $taoTestRunnerNpmLocales = "{$jsBaseWww}node_modules/@oat-sa-private/tao-test-runner-qtinui/locale";

        $clientLibRegistry = ClientLibRegistry::getRegistry();
        /** @noinspection PhpPossiblePolymorphicInvocationInspection */
        $clientLibRegistry->register(self::LIBRARY_ID, $taoTestRunnerNpmDist);
        $clientLibRegistry->register(self::LOCALES_ID, $taoTestRunnerNpmLocales);

        return Report::createSuccess("Registered $taoTestRunnerNpmDist library.");
    }
}
