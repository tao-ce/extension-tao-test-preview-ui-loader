<body id='nui' data-config={{config}}>
	<div id='feedback-box'></div>
	<link rel="stylesheet" href="{{rootUrl}}taoTestPreviewUILoader/views/node_modules/@oat-sa-private/ui-identity/dist/main.css">
	<link rel="stylesheet" href="{{rootUrl}}taoTestPreviewUILoader/views/js/previewer/adapter/css/previewNUI.css">
	<script id="amd-loader" data-config="{{rootUrl}}tao/ClientConfig/config?extension=taoTestPreviewUILoader"
		src="{{rootUrl}}tao/views/js/lib/require.js" data-main="{{rootUrl}}tao/views/js/loader/bootstrap.js"
		data-controller="{{controller}}" data-params="{{config}}"></script>
</body>
