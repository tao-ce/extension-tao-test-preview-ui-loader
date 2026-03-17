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
    'taoItems/runner/api/itemRunner',
    'taoTestPreviewUILoader/taoQtiNui',
    'taoItems/assets/manager',
    'taoItems/assets/strategies',
    'tpl!taoTestPreviewUILoader/previewer/runner/tpl/qtiItemNUI',
    'taoTestPreviewUILoader/previewer/helpers/checkFigure',
    'taoMediaManager/richPassage/helpers',
    'taoTestPreviewUILoader/previewer/helpers/removeNamespaces',
    'taoTestPreviewUILoader/previewer/runner/config/itemRunnerConfig',
    'taoTestPreviewUILoader/previewer/helpers/pdfStrategy',
    'css!taoTestPreviewUILoader/previewer/runner/css/qtiItemNUI'
], function (
    _,
    $,
    iframeNotifier,
    itemRunnerFactory,
    qtiNui,
    assetManagerFactory,
    assetStrategies,
    runnerTpl,
    checkFigure,
    helper,
    removeNamespaces,
    itemRunnerConfig,
    pdfStrategy
) {
    'use strict';

    const __ = qtiNui.__;
    //the provider needs to be registered globally, once.
    itemRunnerFactory.register(qtiNui.qtiItemRunner.name, qtiNui.qtiItemRunner);
    /**
     * Builds a test runner to preview test
     * @param {jQuery|HTMLElement|String} container - The container in which renders the component
     * @param {Object} [itemDataObject] - The item Data json
     * @returns {previewer}
     */
    return function qtiItemPreviewerFactory(container, config = {}, itemDataObject = {})
    {
        //the asset manager should support taomedia strategy
        const assetManager = assetManagerFactory([
            pdfStrategy,
            assetStrategies.taomedia,
            assetStrategies.packedUrl,
            assetStrategies.baseUrl,
            assetStrategies.base64,
            assetStrategies.external
        ]);

        checkFigure(itemDataObject.content);
        removeNamespaces(itemDataObject.content);
        itemRunnerConfig.previewerMode = { submitResponseUrl: itemDataObject.submitResponseUrl };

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
                return helper.checkAndInjectStylesInItemData(itemDataObject).then(data => {
                    const runner = itemRunnerFactory(qtiNui.qtiTestRunner.name, itemDataObject, {
                        assetManager,
                        itemContainerHeight: 'var(--previewer-item-height)',
                        itemContainerOffsetTop: 'var(--previewer-item-offset-top)',
                        itemContainerWidth: 'var(--previewer-item-width)',
                        itemContainerOffsetRight: 'var(--previewer-item-offset-right)',
                        itemRunnerConfig
                    })
                        .on('render', () => {
                            iframeNotifier.parent('nuipreviewready', {
                                title: itemDataObject.content.data.attributes.title,
                                runner
                            });
                        })
                        .on('close', () => {
                            iframeNotifier.parent('nuipreviewclose');
                        })
                        .spread(this, 'error')
                        .init()
                        .render($(container).append(runnerTpl()).find('.previewer-item-ui-component'));
                    return Promise.resolve(runner);
                });
            });
    };
});
