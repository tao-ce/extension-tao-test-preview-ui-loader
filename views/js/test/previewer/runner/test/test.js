// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2022 (original work) Open Assessment Technologies SA ;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

define([
    'jquery',
    'lodash',
    'taoTestPreviewUILoader/previewer/runner/qtiTestNUI',
    'json!taoQtiTestPreviewer/test/samples/json/initTestPreview.json',
    'json!taoQtiTestPreviewer/test/samples/json/initTestPreview2Items.json',
    'json!taoQtiTestPreviewer/test/samples/json/itemData.json',
    'json!taoTestPreviewUILoader/test/samples/json/portableElements.json',
    'lib/jquery.mockjax/jquery.mockjax'
], function($, _, qtiTestPreviewerNUIFactory, initTestPreview, initTestPreview2Items, itemData, portableElements) {
    'use strict';

    QUnit.module('qtiTestNUI');

    // Prevent the AJAX mocks to pollute the logs
    $.mockjaxSettings.logger = null;
    $.mockjaxSettings.responseTime = 1;

    // Restore AJAX method after each test
    QUnit.testDone(function() {
        $.mockjax.clear();
    });

    QUnit.test('module', function(assert) {
        assert.expect(2);
        assert.equal(typeof qtiTestPreviewerNUIFactory, 'function', 'The qtiTestPreviewerNUIFactory module exposes a function');
        assert.equal(typeof qtiTestPreviewerNUIFactory($('#qunit-fixture')).then, 'function', 'The qtiTestPreviewerNUIFactory module returns a thenable (a Promise)');
    });

    QUnit.test('visual test', function(assert) {
        const ready = assert.async();

        assert.expect(6);

        $.mockjax([{
            url: '*/init',
            responseText: initTestPreview
        }, {
            url: '*/load',
            responseText: portableElements
        }, {
            url: '*/getItem',
            responseText: itemData
        }]);

        const $container = $('#qunit-visual');

        const config = {
            testUri: 'localhost.tao',
            context: {
                locale: 'nb-NO'
            }
        }

        qtiTestPreviewerNUIFactory($container, config)
            .then(runner => {
                assert.ok(true, 'the test runner previewer was instantiated');
                assert.equal(typeof runner.init, 'function', 'the test runner has init method');
                assert.equal(typeof runner.render, 'function', 'the test runner has render method');
                assert.equal(typeof runner.loadItem, 'function', 'the test runner has loadItem method');
                runner
                    .on('error', err => {
                        assert.ok(false, 'An error has occurred');
                        assert.pushResult({
                            result: false,
                            message: err
                        });
                        ready();
                    })
                    .on('ready', () => {
                        runner
                            .after('renderitem', () => {
                                assert.ok(true, 'The previewer has been rendered');
                                const button = $container.find('button[name="finish"]').get(0);
                                assert.equal(button.innerText, 'AVSLUTT OG LEVER', 'The test UI is in the expected locale');
                                ready();
                            });
                    })
            });
    });
});
