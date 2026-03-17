// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2021 (original work) Open Assessment Technologies SA;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

define(['lodash', 'i18n', 'module'], function (_, __, module) {
    'use strict';

    const config = module.config();

    /**
     * Check if all PCI presents in portableElements
     * @param {Object} itemData
     * @param {Object} portableElements - contains only IMS PCI (see createPortalbleElements)
     * @returns {String} error messages or empty string
     */
    return function checkPCIs(itemData, portableElements) {
        const messages = [];
        if (!config.disable && itemData.data && itemData.data.body && itemData.data.body.elements) {
            _.forEach(itemData.data.body.elements, element => {
                if (element.qtiClass === 'customInteraction' && !portableElements.pci[element.typeIdentifier]) {
                    messages.push(__('Interaction %s is not supported in test runner.', element.typeIdentifier));
                }
            });
        }
        return messages.join(' ');
    };
});
