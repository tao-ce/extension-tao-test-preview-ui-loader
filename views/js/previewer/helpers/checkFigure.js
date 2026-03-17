// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2021-2022 (original work) Open Assessment Technologies SA;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

define(['lodash'], function (_) {
    'use strict';

    /**
     * Check all figures and replace figcaption element by markup in body in one Element
     * @param {Object} element
     */
    function checkFigureInElement(element = {}) {
        _.forEach(['elements', 'choices'], elementCollection => {
            if (elementCollection === 'choices' && _.isArray(element[elementCollection])) {
                // in MatchInterection choices is Array of match sets
                _.forEach(element[elementCollection], choiceMatch => {
                    _.forEach(choiceMatch, choice => {
                        checkFigureInElement(choice);
                    });
                });
            } else {
                _.forEach(element[elementCollection], childElement => {
                    if (childElement.qtiClass === 'figure') {
                        _.forEach(childElement.body.elements, (elem, key) => {
                            if (elem.qtiClass === 'figcaption') {
                                childElement.body.body = childElement.body.body.replace(
                                    `{{${key}}}`,
                                    `<figcaption>${childElement.body.elements[key].body.body}</figcaption>`
                                );
                                delete childElement.body.elements[key];
                            }
                        });
                    } else {
                        checkFigureInElement(childElement);
                    }
                });
            }
        });
        if (element.body) {
            checkFigureInElement(element.body);
        }
        if (element.prompt) {
            checkFigureInElement(element.prompt);
        }
        return;
    }

    /**
     * Check all figures and replace figcaption elements by markup in body
     * @param {Object} itemData
     */
    return function checkFigureInItemData(itemData = {}) {
        if (itemData.data && itemData.data.body) {
            checkFigureInElement(itemData.data.body);
        }
        return;
    };
});
