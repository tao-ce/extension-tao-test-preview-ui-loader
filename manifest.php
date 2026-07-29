<?php

// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2020-2023 (original work) Open Assessment Technologies SA;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

use oat\taoTestPreviewUILoader\scripts\install\RegisterClientLibs;
use oat\taoTestPreviewUILoader\scripts\install\RegisterItemRunnerConfig;
use oat\taoTestPreviewUILoader\scripts\install\RegisterEnableTooltips;
use oat\taoTestPreviewUILoader\scripts\install\RegisterTestPreviewer;
use oat\taoTestPreviewUILoader\scripts\install\RegisterItemPreviewer;
use oat\taoTestPreviewUILoader\scripts\install\SetupProviders;

return [
    'name'           => 'taoTestPreviewUILoader',
    'label'          => 'extension-tao-test-preview-ui-loader',
    'description'    => 'Extension that provides test previewer',
    'license'        => 'AGPL-3.0-only OR LicenseRef-TAO-Commercial-License',
    'author'         => 'Open Assessment Technologies SA',
    'managementRole' => 'http://www.tao.lu/Ontologies/generis.rdf#taoTestPreviewUILoaderManager',
    'acl'            => [
        [
            'grant',
            'http://www.tao.lu/Ontologies/generis.rdf#taoTestPreviewUILoaderManager',
            ['ext' => 'taoTestPreviewUILoader']
        ],
    ],
    'install'        => [
        'php' => [
            RegisterTestPreviewer::class,
            RegisterItemPreviewer::class,
            SetupProviders::class,
            RegisterClientLibs::class,
            RegisterItemRunnerConfig::class,
            RegisterEnableTooltips::class
        ]
    ],
    'uninstall'      => [],
    'routes'         => [
        '/taoTestPreviewUILoader' => 'oat\\taoTestPreviewUILoader\\controller'
    ],
    'constants'      => [
        # views directory
        'DIR_VIEWS' => __DIR__ . DIRECTORY_SEPARATOR . 'views' . DIRECTORY_SEPARATOR,

        #BASE URL (usually the domain root)
        'BASE_URL'  => ROOT_URL . 'taoTestPreviewUILoader/',
    ],
    'extra'          => [
        'structures' => __DIR__ . DIRECTORY_SEPARATOR . 'controller' . DIRECTORY_SEPARATOR . 'structures.xml',
    ]
];
