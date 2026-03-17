// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2020 (original work) Open Assessment Technologies SA ;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License
/**
 * @author Hanna Dzmitryieva <hanna@taotesting.com>
 */
define([
    'taoTestPreviewUILoader/previewer/adapter/previewNUI',
], function ( preview ) {
    'use strict';

    /**
     * Wraps the item previewer in order to be loaded by the taoTests previewer factory
     */
    return {
        name: 'qtiItemNUI',

        /**
         * Builds and shows the item previewer
         *
         * @param {String} uri - The URI of the test to load
         * @param {Object} [config] - Some config entries
         */
        init(uri, config = {}) {
            config.itemUri = uri;

            const controller = 'taoTestPreviewUILoader/controller/startItemNUI';
            preview.init(config, controller, 'item');
        }
    };
});
