// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

module.exports = function(grunt) {
    'use strict';

    const watch       = grunt.config('watch') || {};
    const qunit       = grunt.config('qunit') || {};
    const testUrl     = `http://127.0.0.1:${grunt.option('testPort')}`;
    const root        = grunt.option('root');

    const testRunners = `${root}/taoTestPreviewUILoader/views/js/test/**/test.html`;
    const testFiles = `${root}/taoTestPreviewUILoader/views/js/test/**/test.js`;

    //extract unit tests
    const extractTests = function extractTests(){
        return grunt.file.expand([testRunners]).map(function(path){
            return path.replace(root, testUrl);
        });
    };

    /**
     * tests to run
     */
    qunit.taotestpreviewuiloader = {
        options : {
            console : true,
            urls : extractTests()
        }
    };


    watch.taotestpreviewuiloader = {
        files : [testRunners, testFiles],
        tasks : ['qunit:taotestpreviewuiloader'],
        options : {
            debounceDelay : 10000
        }
    };

    grunt.config('qunit', qunit);
    grunt.config('watch', watch);

    grunt.registerTask('taotestpreviewuiloadertest', ['qunit:taotestpreviewuiloader']);
};
