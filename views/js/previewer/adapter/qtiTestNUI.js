// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2020 (original work) Open Assessment Technologies SA ;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License
/**
 * @author Hanna Dzmitryieva <hanna@taotesting.com>
 */
define([
    'jquery',
    'taoTestPreviewUILoader/previewer/adapter/previewNUI',
], function ( $, preview ) {
    'use strict';

    /**
     * Wraps the test previewer in order to be loaded by the taoTests previewer factory
     */
    return {
        name: 'qtiTestNUI',

        /**
         * Builds and shows the test previewer
         *
         * @param {String} testUri - The URI of the test to load
         * @param {Object} [config] - Some config entries
         */
        init(testUri, config = {}) {
            config.testUri = testUri;

            const logo = {
                src: $('#tao-main-logo').attr('src'),
                alt: $('#tao-main-logo').attr('alt')
            };
            config.themes = {
                testRunner: {
                    logo,
                    menu: {
                        footer: {
                            logo
                        }
                    }
                }
            };

            const controller = 'taoTestPreviewUILoader/controller/startTestNUI';
            preview.init(config, controller, 'test');
        }
    };
});
