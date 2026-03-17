// SPDX-FileCopyrightText: 2012-2026 Open Assessment Technologies S.A.
// Copyright (C) 2022 (original work) Open Assessment Technologies SA;
//
// SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-TAO-Commercial-License

define(['util/url'], function (urlUtil) {
    'use strict';

    const pdfStrategy = {
        name: 'pdf.worker',
        handle: function handlePackedUrl(url, data) {
            if (typeof data.baseUrl === 'string' && url.source === 'pdf.worker.min.js') {
                const base = urlUtil.parse(data.baseUrl);
                return `${base.protocol}://${base.authority}/taoTestPreviewUILoader/views/js/loader/pdf.worker.min.js`;
            }
        }
    };
    return pdfStrategy;
});
