// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2020-2024 (original work) Open Assessment Technologies SA;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

define([
    'i18n',
    'core/logger',
    'iframeNotifier',
    'taoTestPreviewUILoader/previewer/runner/qtiItemNUI',
    'core/request',
    'util/url',
    'taoTestPreviewUILoader/previewer/helpers/getIMSPCIs',
    'taoTestPreviewUILoader/previewer/helpers/checkPCIs',
    'taoQtiItem/qtiCreator/helper/xincludeLoader'
], function (
    __,
    loggerFactory,
    iframeNotifier,
    qtiItemPreviewerFactory,
    request,
    urlUtil,
    getIMSPCIs,
    checkPCIs,
    xincludeLoader
) {
    'use strict';
    const logger = loggerFactory('taoTestPreviewUILoader/controller/startItemNUI');

    function filterTextInteractionElements(elements) {
        if (!elements) {
            return {};
        }
        return Object.entries(elements)
            .filter(([key, element]) => element.typeIdentifier === 'textReaderInteraction')
            .reduce((elements, [key, element]) => {
                elements[key] = element;
                return elements;
            }, {});
    }

    function parsePages(pages) {
        if ('string' === typeof pages) {
            try {
                return JSON.parse(pages);
            } catch (err) {
                logger.error(err);
                return [];
            }
        }
        return pages;
    }

    function updateTextInteractionElementPages(elements, baseUrl) {
        return Promise.all(
            Object.entries(elements).map(([elementKey, element]) => {
                if (element && element.properties && element.properties.pages) {
                    const pages = parsePages(element.properties.pages);
                    return xincludeLoader.loadByElementPages(pages, baseUrl).then(updatedPages => {
                        element.properties.pages = JSON.stringify(updatedPages);
                        elements[elementKey] = element;
                    });
                }
            })
        );
    }

    return {
        start(config) {
            window.__knownParent__ = true;
            Promise.all([
                request({
                    url: urlUtil.route('getItem', 'Previewer', 'taoQtiTestPreviewer'),
                    data: {
                        serviceCallId: 'previewer',
                        itemUri: config.itemUri
                    },
                    noToken: true
                }),
                getIMSPCIs()
            ])
                .then(([data, imsPCIs]) => {
                    let filteredElements = {};
                    if (
                        data &&
                        data.content &&
                        data.content.data &&
                        data.content.data.body &&
                        data.content.data.body.elements
                    ) {
                        filteredElements = filterTextInteractionElements(data.content.data.body.elements);
                    }
                    if (Object.keys(filteredElements).length > 0) {
                        return updateTextInteractionElementPages(filteredElements, data.baseUrl).then(() => [
                            data,
                            imsPCIs
                        ]);
                    } else {
                        return Promise.resolve([data, imsPCIs]);
                    }
                })
                .then(([data, imsPCIs]) => {
                    data.itemIdentifier = data.content.data.identifier;
                    data.itemData = data.content;
                    data.portableElements = { pci: imsPCIs };
                    data.submitResponseUrl = urlUtil.route('submitItem', 'Previewer', 'taoQtiTestPreviewer', {
                        serviceCallId: 'previewer',
                        itemUri: config.itemUri
                    });
                    const wrongPCI = checkPCIs(data.itemData, data.portableElements);
                    if (wrongPCI) {
                        iframeNotifier.parent('nuipreviewerror', new Error(wrongPCI));
                        return;
                    }
                    return qtiItemPreviewerFactory(window.document.body, config,  data).then(runner => {
                        runner.on('error', function (err) {
                            logger.error(err);
                            iframeNotifier.parent(
                                'nuipreviewerror',
                                new Error(
                                    __('Sorry, this item cannot be previewed. Please contact your administrator.')
                                )
                            );
                        });
                    });
                })
                .catch(err => {
                    logger.error(err);
                    iframeNotifier.parent(
                        'nuipreviewerror',
                        new Error(__('Sorry, this item cannot be previewed. Please contact your administrator.'))
                    );
                });
        }
    };
});
