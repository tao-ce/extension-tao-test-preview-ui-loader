// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2020-2022 (original work) Open Assessment Technologies SA ;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License
/**
 * @author Hanna Dzmitryieva <hanna@taotesting.com>
 */
define([
    'lodash',
    'jquery',
    'iframeNotifier',
    'taoTests/runner/runner',
    'taoItems/runner/api/itemRunner',
    'taoTestPreviewUILoader/taoQtiNui',
    'taoTests/runner/proxy',
    'taoTestPreviewUILoader/previewer/proxy/test',
    'taoItems/assets/strategies',
    'tpl!taoTestPreviewUILoader/previewer/runner/tpl/qtiTestNUI',
    'taoTestPreviewUILoader/previewer/helpers/pdfStrategy',
    'taoTestPreviewUILoader/previewer/runner/config/itemRunnerConfig',
    'css!taoTestPreviewUILoader/previewer/runner/css/qtiTestNUI'
], function (
    _,
    $,
    iframeNotifier,
    testRunnerFactory,
    itemRunner,
    qtiNui,
    proxy,
    proxyProvider,
    assetStrategies,
    runnerTpl,
    pdfStrategy,
    itemRunnerConfig
) {
    'use strict';

    // use locally the i18n implementation exposed by the test runner
    const __ = qtiNui.__;

    //the provider needs to be registered globally, once.
    testRunnerFactory.registerProvider(qtiNui.qtiTestRunner.name, qtiNui.qtiTestRunner);
    proxy.registerProvider('qtiTestPreviewerProxy', proxyProvider);
    itemRunner.register(qtiNui.qtiItemRunner.name, qtiNui.qtiItemRunner);

    /**
     * Builds a test runner to preview test
     * @param {jQuery|HTMLElement|String} container - The container in which renders the component
     * @param {Object} [config] - The testRunner options
     * @param {String} [config.testUri] - The test URI
     * @param {String} [config.themes] - The themes configuration.
     * @returns {Promise<previewer>}
     */
    return function qtiTestPreviewerNUIFactory(container, config = {}) {
        const serviceCallId = 'preview-nui';

        //the asset manager should support taomedia strategy
        const assetManager = qtiNui.getAssetManager(serviceCallId);
        assetManager.prependStrategy(pdfStrategy);
        assetManager.prependStrategy(assetStrategies.taomedia);

        /**
         * Dictionary loader, called by __.setFallbackLocale() and __.setLocale()
         * @param {String} locale
         * @returns {Promise<Object>} - resolves with messages object, or empty object if file not loaded. Fallback locale will handle such cases.
         */
        function loadDictionary(locale) {
            const messagesJsonUrl = `json!taoTestPreviewUILoader/taoQtiNuiLocales/${locale}/messages.json`;
            // @see https://requirejs.org/docs/api.html#afterload
            return new Promise(
                resolve => require([messagesJsonUrl], resolve, () => resolve({})) // success // error
            );
        }
        __.setDictionaryLoader(loadDictionary);

        //i18n file has to be loaded before testRunnerConfig.options.locale can be set
        return __.setFallbackLocale('en-US')
            .then(() => __.setLocale(config && config.context && config.context.locale))
            .then(() => {
                // TODO: move testRunnerConfig.options.liteMode and testRunnerConfig.options.itemRunnerConfig to config file
                const testRunnerConfig = {
                    testDefinition: 'test-container',
                    serviceCallId,
                    renderTo: $(container).append(runnerTpl()).find('.previewer-test-ui-component'),
                    options: {
                        testUri: config.testUri,
                        liteMode: false,
                        locale: __.getLocale(),
                        assetManager,
                        itemRunnerConfig
                    },
                    themes: config.themes
                };

                const runner = testRunnerFactory(qtiNui.qtiTestRunner.name, qtiNui.plugins, testRunnerConfig)
                    .on('ready', () => {
                        iframeNotifier.parent('nuipreviewready', {
                            title: runner.getTestMap().title,
                            runner,
                            locale: testRunnerConfig.options.locale
                        });
                    })
                    .on('destroy', () => {
                        iframeNotifier.parent('nuipreviewclose');
                    })
                    .init();
                return runner;
            });
    };
});
