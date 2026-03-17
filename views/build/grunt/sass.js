// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

module.exports = function(grunt) {
    'use strict';

    const root    = `${grunt.option('root')}/taoTestPreviewUILoader/views/`;
    const pluginDir = `${root}js/runner/plugins/`;

    grunt.config.merge({
        sass : {
            taotestpreviewuiloader: {
                files : [{
                    expand: true,
                    src: `${root}js/**/scss/*.scss`,
                    rename : function rename(dest, src){
                        return src.replace(/scss/g, 'css');
                    }
                }]
            },
        },
        watch : {
            taotestpreviewuiloadersass : {
                files : [`${root}scss/**/*.scss`, `${pluginDir}**/*.scss`],
                tasks : ['sass:taotestpreviewuiloader'],
                options : {
                    debounceDelay : 1000
                }
            }
        },
        notify : {
            taotestpreviewuiloadersass : {
                options: {
                    title: 'Grunt SASS',
                    message: 'SASS files compiled to CSS'
                }
            }
        }
    });

    //register an alias for main build
    grunt.registerTask('taotestpreviewuiloadersass', ['sass:taotestpreviewuiloader']);
};
