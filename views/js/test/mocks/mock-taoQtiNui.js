// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2023 (original work) Open Assessment Technologies SA ;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License
define(['jquery'], function ($) {
    'use strict';

    const $container = $('#qunit-visual');
    let dictionary = null;
    let msgid = 'Finish the test';
    let loadFunction = null;
    let lng = null;

    return {
        __: {
            getLocale() {
                return lng;
            },
            setDictionaryLoader(load) {
                loadFunction = load;
            },
            setFallbackLocale(loc) {
                lng = loc;
                return Promise.resolve();
            },
            setLocale(loc) {
                return loadFunction(loc || lng).then(dic => dictionary = dic);
            }
        },
        qtiTestRunner: {
            name: 'mock-test-runner',
            init() {
                setTimeout( () => this.trigger('mock-runner-loaded'), 250);
            },
            render() {
                if (dictionary && dictionary[msgid]) {
                    $container.append($(`<button name="finish" style="text-transform: uppercase;">${dictionary[msgid]}</button>`));
                }
                setTimeout( () => this.trigger('renderitem'), 400);
            },
            loadAreaBroker() {
            }
        },
        qtiItemRunner: {
            name: 'mock-item-runner',
            init() {
                setTimeout( () => this.trigger('mock-runner-loaded'), 250);
            }
        },
        getAssetManager() {
            return {
                prependStrategy() {

                }
            };
        },
        plugins: {}
    };
});
