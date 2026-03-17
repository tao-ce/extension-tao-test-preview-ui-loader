// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2022 (original work) Open Assessment Technologies SA;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

define(['lodash', 'taoQtiItem/qtiItem/helper/xmlNsHandler'], function (_, xmlNsHandler) {
    'use strict';

    /**
     * Check all elements and remove namespace qh5 from body
     * @param {Object} element
     */
    function removeNamespaces(element = {}) {
        _.forEach(['elements', 'choices'], elementCollection => {
            if (elementCollection === 'choices' && _.isArray(element[elementCollection])) {
                // in MatchInteraction choices is Array of match sets
                _.forEach(element[elementCollection], choiceMatch => {
                    _.forEach(choiceMatch, choice => {
                        removeNamespaces(choice);
                    });
                });
            } else {
                _.forEach(element[elementCollection], childElement => {
                    removeNamespaces(childElement);
                });
            }
        });
        if (element.body) {
            if (typeof(element.body) === "string") {
                // Remove ns from body source, e.g. A-Block.
                element.body = element.body.replace(/<(\/?)([^:>\s]*:)?([^>]+)>/g, "<$1$3>");
            }
            if (element.body.body) {
                element.body.body = xmlNsHandler.stripNs(element.body.body);
            }
        }
        if (element.prompt && element.prompt.body) {
            element.prompt.body = xmlNsHandler.stripNs(element.prompt.body);
        }
    }

    /**
     * Check all elements and remove namespace qh5 from body
     * @param {Object} itemData
     */
    return function removeNamespacesInItemData(itemData = {}) {
        if (itemData.data && itemData.data.body) {
            removeNamespaces(itemData.data.body);
        }
    };
});
