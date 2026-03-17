// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2021-2022 (original work) Open Assessment Technologies SA ;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

/**
 * Test runner proxy for the QTI test previewer
 *
 * @author Hanna Dzmitryieva <hanna@taotesting.com>
 */
define([
    'lodash',
    'i18n',
    'core/promiseQueue',
    'core/request',
    'util/url',
    'taoQtiTest/runner/helpers/map',
    'taoTestPreviewUILoader/previewer/helpers/getIMSPCIs',
    'taoTestPreviewUILoader/previewer/helpers/checkPCIs',
    'taoMediaManager/richPassage/injectStylesInItemData',
    'taoTestPreviewUILoader/previewer/helpers/checkFigure',
    'taoTestPreviewUILoader/previewer/helpers/removeNamespaces'
], function (
    _,
    __,
    promiseQueue,
    request,
    urlUtil,
    mapHelper,
    getIMSPCIs,
    checkPCIs,
    itemDataHandler,
    checkFigure,
    removeNamespaces
) {
    'use strict';

    const serviceControllerInit = 'TestPreviewer';
    const serviceControllerGetItem = 'Previewer';

    const serviceExtension = 'taoQtiTestPreviewer';

    /**
     * The possible states of the test session,
     * coming from the test context
     * (this state comes from the backend)
     */
    const testSessionStates = Object.freeze({
        initial: 0,
        interacting: 1,
        modalFeedback: 2,
        suspended: 3,
        closed: 4
    });
    /**
     * The possible states of an item session,
     * coming from the test context
     * (this state comes from the backend)
     */
    const itemSessionStates = Object.freeze({
        initial: 0,
        interacting: 1,
        modalFeedback: 2,
        suspended: 3,
        closed: 4,
        solution: 5,
        review: 6
    });
    /**
     * Finds ids of testPart, section and item in testMap for a given item position
     * @param {Object} testMap
     * @param {Number} position item position
     * @returns {Object} object containing testPartId, sectionId, itemIdentifier
     */
    function findIds(testMap, position) {
        const item = mapHelper.getJump(testMap, position);
        if (item) {
            return { testPartId: item.part, sectionId: item.section, itemIdentifier: item.identifier };
        }
        return {};
    }
    /**
     * Finds allowSkipping fro item in testMap for a given itemIdentifier
     * @param {Object} testMap
     * @param {String} itemIdentifier
     * @returns {boolean} allowSkipping
     */
    function getAllowSkipping(testMap, itemIdentifier) {
        const { allowSkipping } = mapHelper.getItem(testMap, itemIdentifier) || {};
        return allowSkipping;
    }
    /**
     * QTI proxy definition
     * Related to remote services calls
     * @type {Object}
     */
    return {
        name: 'qtiTestPreviewerProxy',

        /**
         * Installs the proxy
         */
        install() {
            /**
             * A promise queue to ensure requests run sequentially
             */
            this.queue = promiseQueue();
        },
        /**
         * Initializes the proxy
         * @param {Object} configs - configuration from proxy
         * @param {String} configs.options.testUri - The identifier of the test
         * @returns {Promise} - Returns a promise. The proxy will be fully initialized on resolve.
         *                      Any error will be provided if rejected.
         */
        init(configs) {
            this.itemStore = {};
            return Promise.all([
                request({
                    url: urlUtil.route('init', serviceControllerInit, serviceExtension),
                    data: { testUri: configs.options.testUri }
                }),
                getIMSPCIs()
            ]).then(([response, imsPCIs]) => {
                const data = response.data;
                //the received map is not complete and should be "built"
                this.builtTestMap = mapHelper.reindex(data.testMap);
                const firstItem = this.builtTestMap.jumps[0] || {};
                data.testContext = {
                    itemIdentifier: firstItem.identifier,
                    itemPosition: 0,
                    itemSessionState: 0,
                    testPartId: firstItem.part,
                    sectionId: firstItem.section,
                    canMoveBackward: true,
                    state: testSessionStates.interacting,
                    attempt: 1,
                    options: {},
                    allowSkipping: getAllowSkipping(this.builtTestMap, firstItem.identifier)
                };
                this.portableElements = { pci: imsPCIs };
                return data;
            });
        },

        /**
         * Uninstalls the proxy
         * @returns {Promise} - Returns a promise. The proxy will be fully uninstalled on resolve.
         *                      Any error will be provided if rejected.
         */
        destroy() {
            // no request, just a resources cleaning
            this.queue = null;

            if (this.itemStore) {
                this.itemStore = null;
            }

            // the method must return a promise
            return Promise.resolve();
        },

        /**
         * Gets an item definition by its URI, also gets its current state
         * @param {String} itemIdentifier - The URI of the item to get
         * @returns {Promise} - Returns a promise. The item data will be provided on resolve.
         *                      Any error will be provided if rejected.
         */
        getItem(itemIdentifier) {
            if (itemIdentifier in this.itemStore) {
                // Load item from store
                // issue AUT-2559 figure.image.attr.width is changed to 100% after render
                // return cloned itemData each time
                return Promise.resolve(_.cloneDeep(this.itemStore[itemIdentifier]));
            } else {
                // Load from server; Store in store
                const { uri, label } = mapHelper.getItem(this.builtTestMap, itemIdentifier) || {};
                if (!uri) {
                    throw new Error(__('There is no item %s in the testMap!', itemIdentifier));
                }
                return request({
                    url: urlUtil.route('getItem', serviceControllerGetItem, serviceExtension),
                    data: { serviceCallId: 'previewer', itemUri: uri },
                    noToken: true
                })
                    .then(data => {
                        data.itemData = data.content;
                        data.itemIdentifier = data.content.data.identifier;
                        data.itemState = {};
                        data.portableElements = this.portableElements;
                        const wrongPCI = checkPCIs(data.itemData, data.portableElements);
                        if (wrongPCI) {
                            throw new Error(__('Issue with preview item "%s": %s', label, wrongPCI));
                        }
                        checkFigure(data.itemData);
                        removeNamespaces(data.itemData);
                        return data;
                    })
                    .then(itemData => itemDataHandler(itemData))
                    .then(itemData => {
                        // issue AUT-2559 figure.image.attr.width is changed to 100% after render
                        // store cloned itemData
                        this.itemStore[itemIdentifier] = _.cloneDeep(itemData);
                        return itemData;
                    });
            }
        },

        /**
         * Submits the state and the response of a particular item
         * @param {String} itemIdentifier - The identifier of the item to update
         * @param {Object} state - The state to submit
         * @param {Object} response - The response object to submit
         * @param {Object} [params] - Some optional parameters to join to the call
         * @returns {Promise} - Returns a promise. The result of the request will be provided on resolve.
         *                      Any error will be provided if rejected.
         */
        submitItem(itemIdentifier, state, response, params = {}) {
            const { uri } = mapHelper.getItem(this.builtTestMap, itemIdentifier) || {};
            if (!uri) {
                return Promise.reject(new Error(__('There is no item %s in the testMap!', itemIdentifier)));
            }

            const url = urlUtil.route('submitItem', serviceControllerGetItem, serviceExtension, {
                itemUri: uri
            });

            const requestData = _.assign(
                {
                    itemResponse: JSON.stringify(response),
                    itemState: JSON.stringify(state)
                },
                params
            );

            return request({
                url: url,
                data: requestData,
                method: 'POST',
                noToken: true
            }).then(result => {
                const itemData = this.itemStore[itemIdentifier];

                return {
                    displayFeedbacks: result.displayFeedback || false,
                    itemSession: result.itemSession || {},
                    feedbacks: (itemData && itemData.itemData && itemData.itemData.data && itemData.itemData.data.feedbacks) || {}
                };
            }).catch(err => {
                // Re-throw the error so callers can handle it appropriately
                return Promise.reject(err);
            });
        },

        /**
         * Call action on the test
         * @param {string} itemIdentifier - the current item
         * @param {string} action - the action id
         * @param {Object} params
         * @returns {Promise} resolves with the response
         */
        callItemAction(itemIdentifier, action, params = {}) {
            const dataHolder = this.getDataHolder();
            const testContext = dataHolder.get('testContext');
            const testMap = dataHolder.get('testMap');
            const actions = {
                //simulate backend move action
                move: () => {
                    if (params.direction === 'next') {
                        if (params.scope === 'testPart') {
                            const testPartPosition = testMap.parts[testContext.testPartId].position;
                            const nextPartsSorted = Object.values(testMap.parts)
                                .filter(p => p.position > testPartPosition)
                                .sort((a, b) => a.position - b.position);
                            if (nextPartsSorted.length === 0) {
                                testContext.state = testSessionStates.closed;
                            } else {
                                testContext.itemPosition = Math.min(
                                    testMap.stats.total - 1,
                                    nextPartsSorted[0].position
                                );
                            }
                        } else {
                            if (testContext.itemPosition + 1 >= testMap.stats.total) {
                                testContext.state = testSessionStates.closed;
                            } else {
                                testContext.itemPosition = Math.min(
                                    testMap.stats.total - 1,
                                    testContext.itemPosition + 1
                                );
                            }
                        }
                    }
                    if (params.direction === 'previous') {
                        testContext.itemPosition = Math.max(0, testContext.itemPosition - 1);
                    }
                    if (params.direction === 'jump' && params.ref >= 0) {
                        testContext.itemPosition = params.ref;
                    }

                    const ids = findIds(testMap, testContext.itemPosition);
                    testContext.testPartId = ids.testPartId;
                    testContext.sectionId = ids.sectionId;
                    testContext.itemIdentifier = ids.itemIdentifier;
                    testContext.itemSessionState = itemSessionStates.initial;
                    testContext.allowSkipping = getAllowSkipping(testMap, ids.itemIdentifier);

                    return { testContext, testMap };
                },

                flagItem: () => Promise.resolve()
            };
            actions.skip = actions.move;

            if (params.itemState) {
                // store itemState in itemStore
                this.itemStore[itemIdentifier].itemState = params.itemState;
            }

            if (typeof actions[action] === 'function') {
                return actions[action]();
            }
        },

        /**
         * Calls an action related to the test
         * @returns {Promise} - Returns a promise. The result of the request will be provided on resolve.
         *                      Any error will be provided if rejected.
         */
        callTestAction() {
            // the method must return a promise
            return Promise.resolve();
        }
    };
});
