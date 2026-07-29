// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2020-2022 (original work) Open Assessment Technologies SA ;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License
/**
 * @author Hanna Dzmitryieva <hanna@taotesting.com>
 */
define([
    'context',
    'jquery',
    'lodash',
    'ui/feedback',
    'layout/loading-bar',
    'taoQtiTestPreviewer/previewer/component/topBlock/topBlock',
    'taoQtiTestPreviewer/previewer/plugins/tools/scale/wrapper/previewScaleWrapperNUI',
    'tpl!taoTestPreviewUILoader/previewer/adapter/nuiScript',
    'tpl!taoTestPreviewUILoader/previewer/adapter/nuiScriptBundle',
    'css!taoTestPreviewUILoader/previewer/adapter/css/previewNUI'
], function (context, $, _, feedback, loadingBar, topBlockFactory, scalePlugin, template, templateBundle) {
    'use strict';

    /**
     * Wraps the test previewer in order to be loaded by the taoTests previewer factory
     */
    return {
        name: 'previewNUI',

        /**
         * Builds and shows the test previewer
         *
         * @param {Object} [config] - Some config entries
         * @param {String} [controller] - Start point for iframe.
         * @param {String} [resourceType] - Resource type: 'test' or 'item'.
         */
        init(config = {}, controller, resourceType) {
            loadingBar.start();
            const iframe = document.createElement('iframe');
            iframe.classList.add('nui');
            //with 'hidden' attribute/class, Firefox won't apply styles which define `1rem`, so `getComputedStyle` will return wrong value (16px, not 8px)
            iframe.classList.add('visually-hidden');

            config.context = context;

            const dataForTemplate = {
                config: JSON.stringify(config),
                rootUrl: context.root_url,
                controller
            };
            const html = context.bundle ? templateBundle(dataForTemplate) : template(dataForTemplate);
            document.body.appendChild(iframe);
            iframe.contentWindow.document.open();
            iframe.contentWindow.document.write(html);
            iframe.contentWindow.document.close();
            let topBlock = null;
            $(document)
                .off('nuipreviewready')
                .on('nuipreviewready', (e, { title, runner, locale }) => {
                    loadingBar.stop();
                    iframe.classList.remove('visually-hidden');

                    // locale fallback needs to be removed after implementation of SOLAR translations in item runner preview
                    iframe.contentWindow.document.documentElement.setAttribute('lang', locale || 'en');

                    // initialize scale plugin if this is test preview
                    if (resourceType === 'test') {
                        const areaBroker = runner.getAreaBroker();
                        const scale = scalePlugin(runner, {
                            wrapper: areaBroker.getContainer(),
                            container: areaBroker.getTestRunnerArea()
                        });
                        scale.init();
                        scale.render();

                        topBlock = topBlockFactory(window.document.body, {
                            isTest: resourceType === 'test',
                            title,
                            onClose: () => {
                                runner.finish ? runner.finish() : $(document).trigger('nuipreviewclose');
                            }
                        });
                    }

                    // initialize scale plugin if this is item preview
                    if (resourceType === 'item') {
                        const $runnerContainer = $(runner.container);
                        const $scaleTarget = $runnerContainer.children().first();

                        if (!$scaleTarget.length) {
                            return;
                        }

                        if (runner.scalePluginInstance) {
                            runner.scalePluginInstance.destroy();
                        }
                        runner.scalePluginInstance = scalePlugin(runner, {
                            wrapper: runner.container,
                            container: $scaleTarget
                        });
                        runner.scalePluginInstance.init();
                        runner.scalePluginInstance.render();
                        // Trigger 'enablenav' to make sure the scale plugin API is enabled properly
                        runner.trigger('enablenav');
                    }
                });
            $(document)
                .off('nuipreviewclose')
                .on('nuipreviewclose', () => {
                    iframe.remove();
                    if (topBlock) {
                        topBlock.destroy();
                        topBlock = null;
                    }
                });
            $(document)
                .off('nuipreviewerror')
                .on('nuipreviewerror', (e, err) => {
                    iframe.remove();
                    if (topBlock) {
                        topBlock.destroy();
                        topBlock = null;
                    }
                    loadingBar.stop();
                    if (!_.isUndefined(err.message)) {
                        feedback().error(err.message);
                    }
                });
        }
    };
});
