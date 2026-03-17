// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2020-2022 (original work) Open Assessment Technologies SA;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

define([
    'lodash',
    'i18n',
    'core/logger',
    'iframeNotifier',
    'taoTestPreviewUILoader/previewer/runner/qtiTestNUI'
], function (_, __, loggerFactory, iframeNotifier, qtiTestPreviewerFactory) {
    'use strict';
    const logger = loggerFactory('taoTestPreviewUILoader/controller/startTestNUI');

    return {
        start(config) {
            window.__knownParent__ = true;

            function handleError(err) {
                logger.error(err);
                // issue TAO PCIs can't be rendered in Solar Preview 
                if (err.message === 'Cannot read properties of null (reading \'runtime\')') {
                    iframeNotifier.parent(
                        'nuipreviewerror',
                        new Error(__('Sorry, this test cannot be previewed. Please contact your administrator.'))
                    );
                } else {
                    iframeNotifier.parent('nuipreviewerror', err);
                }
                
            }

            qtiTestPreviewerFactory(window.document.body, config)
                .then(runner => {
                    runner.on('error', handleError);
                })
                .catch(handleError);
        }
    };
});
