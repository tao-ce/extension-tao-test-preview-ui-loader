// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2020-2024 (original work) Open Assessment Technologies SA;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

/**
 * configure the extension bundles
 * @author Hanna Dzmitryieva <hanna@taotesting.com>
 *
 * @param {Object} grunt - the grunt object (by convention)
 */

module.exports = function (grunt) {
    'use strict';
    const uiIdentitySrc = `${grunt.option(
        'root'
    )}/taoTestPreviewUILoader/views/node_modules/@oat-sa-private/ui-identity/dist`;
    const pdfWorkerSrc = `${grunt.option(
        'root'
    )}/taoTestPreviewUILoader/views/node_modules/@oat-sa-private/tao-test-runner-qtinui/dist`;
    const dist = `${grunt.option('root')}/taoTestPreviewUILoader/views/js/loader`;

    grunt.config.merge({
        bundle: {
            taotestpreviewuiloader: {
                options: {
                    extension: 'taoTestPreviewUILoader',
                    outputDir: 'loader',
                    paths: require('./paths.json'),
                    dependencies: [
                        'taoTests',
                        'taoQtiTest',
                        'taoItems',
                        'taoQtiTestPreviewer',
                        'taoMediaManager',
                        'taoQtiItem'
                    ],
                    bundles: [
                        {
                            name: 'testPreviewUILoader',
                            babel: true,
                            include: ['taoTestPreviewUILoader/previewer/adapter/**/*'],
                            dependencies: [
                                'taoTests/loader/taoTestsRunner.min',
                                'taoQtiTest/loader/taoQtiTestRunner.min',
                                'taoItems/loader/taoItemsRunner.min',
                                'taoQtiTestPreviewer/loader/qtiPreviewer.min'
                            ]
                        },
                        {
                            name: 'testPreviewNUI',
                            babel: true,
                            bootstrap: true,
                            include: [
                                'taoTestPreviewUILoader/controller/**/*',
                                'taoTestPreviewUILoader/previewer/runner/**/*'
                            ],
                            exclude: ['taoTestPreviewUILoader/taoQtiNui'],
                            dependencies: [
                                'taoTests/loader/taoTestsRunner.min',
                                'taoQtiTest/loader/taoQtiTestRunner.min',
                                'taoItems/loader/taoItemsRunner.min',
                                'taoQtiTestPreviewer/loader/qtiPreviewer.min',
                                'taoTestPreviewUILoader/loader/taoQtiNui.min',
                                'taoMediaManager/loader/injectStylesInItemData.min',
                                'taoQtiItem/loader/taoQtiItemRunner.min'
                            ]
                        },
                        {
                            name: 'taoQtiNui',
                            uglify: false,
                            include: ['taoTestPreviewUILoader/taoQtiNui'],
                            dependencies: [
                                'taoTests/loader/taoTestsRunner.min',
                                'taoQtiTest/loader/taoQtiTestRunner.min',
                                'taoItems/loader/taoItemsRunner.min',
                                'taoQtiTestPreviewer/loader/qtiPreviewer.min',
                                'taoMediaManager/loader/injectStylesInItemData.min'
                            ]
                        }
                    ]
                }
            }
        },
        copy: {
            taotestpreviewuiloader: {
                options: {
                    force: true
                },
                files: [
                    { expand: true, cwd: uiIdentitySrc, src: ['fonts/*', 'main.css', 'main.css.map'], dest: dist },
                    { expand: true, cwd: pdfWorkerSrc, src: ['pdf.worker.min.js'], dest: dist }
                ]
            }
        }
    });

    // bundle task
    grunt.registerTask('taotestpreviewuiloaderbundle', [
        'bundle:taotestpreviewuiloader',
        'copy:taotestpreviewuiloader'
    ]);
};
