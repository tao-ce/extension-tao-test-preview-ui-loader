// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2023 (original work) Open Assessment Technologies SA;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

define(['jquery', 'lodash', 'util/url'], function ($, _, urlUtil) {
    'use strict';

    const CACHE_TIME = 15 * 60 * 1000; // 15 min
    const STORE_NAME = 'IMSPCIs';
    const STORE_DATE_NAME = 'IMSPCIs_date';

    // cached responsed from qtiItemPci/PciLoader/load
    // saved in sessionStorage because preview is run in iframe
    // call only once for one preview/iframe
    const stored = sessionStorage.getItem(STORE_NAME);
    const lastLoadDate = sessionStorage.getItem(STORE_DATE_NAME);
    const loadedIMSPCIs = stored ? JSON.parse(stored) : null;

    function loadPCIs() {
        // core/request has timeout and canceled in case customer has 2xx PCIs in registry
        // for this case using $.ajax as it is done in qtiItemPci/views/js/pciProvider.js
        return new Promise(function (resolve, reject) {
            $.ajax({
                url: urlUtil.route('load', 'PciLoader', 'qtiItemPci'),
                dataType: 'json',
                type: 'GET',
                cache: true
            })
                .done(pcis => {
                    const imsPCIs = createIMSPCIs(pcis);
                    sessionStorage.setItem(STORE_NAME, JSON.stringify(imsPCIs));
                    sessionStorage.setItem(STORE_DATE_NAME, new Date());
                    resolve(imsPCIs);
                })
                .fail(reject);
        });
    }

    /**
     * Prepend a base to an URL
     * @param {Object} url - a parsed URL
     * @param {String} base - the base to prepend
     * @param {Boolean} [slashcat = false] - remove dots, double slashes, etc.
     * @returns {String} the URL
     */
    function prependToUrl(url, base, slashcat) {
        //is slashcat we manage slash concact
        if (slashcat === true) {
            return `${base.replace(/\/$/, '')}/${url.directory
                .replace(/^\.\//, '')
                .replace(/^\//, '')}${encodeURIComponent(url.file.replace(/^\.\//, '').replace(/^\//, ''))}`;
        }

        return base + url.directory.replace(/^\.?\//, '') + encodeURIComponent(url.file.replace(/^\.?\//, ''));
    }

    /**
     * Create portableElements.pci section with IMS PCI only for itemData object
     * Set absolute path in runtime.hook
     * @param {Object} pci - a parsed URL
     * @returns {Object} imsPCI
     */
    function createIMSPCIs(pci) {
        const imsPCI = {};
        _.forEach(pci, (value, key) => {
            const pciData = value[0];
            if (pciData.model === 'IMSPCI') {
                // if no runtime.hook then module path should be used
                if (!pciData.runtime.hook) {
                    _.forEach(pciData.runtime.modules || {}, function (paths) {
                        if (paths && _.isString(paths)) {
                            pciData.runtime.hook = paths;
                        } else if (_.isArray(paths) && paths.length) {
                            pciData.runtime.hook = paths[0];
                        }
                    });
                }
                // runtime.hook should be absolute path for newUI test runner
                const url = urlUtil.parse(pciData.runtime.hook);
                if (typeof pciData.baseUrl === 'string' && urlUtil.isRelative(url)) {
                    pciData.runtime.hook = prependToUrl(url, pciData.baseUrl, pciData.slashcat);
                    imsPCI[key] = [pciData];
                }
            }
        });
        return imsPCI;
    }

    /**
     * Load IMS PCIs
     * @returns {Promise}
     */
    return function getIMSPCIs() {
        if (loadedIMSPCIs) {
            if (new Date() - new Date(lastLoadDate) > CACHE_TIME) {
                // load PCIs in background for next previews
                loadPCIs();
            }
            return Promise.resolve(loadedIMSPCIs);
        }
        return loadPCIs();
    };
});
