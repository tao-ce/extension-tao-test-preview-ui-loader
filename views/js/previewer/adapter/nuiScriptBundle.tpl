<body id='nui' data-config={{config}}>
	<div id='feedback-box'></div>
	<script src='{{rootUrl}}tao/views/js/loader/vendor.min.js'></script>
	<link rel="stylesheet" href="{{rootUrl}}taoTestPreviewUILoader/views/js/loader/main.css">
	<link rel="stylesheet" href="{{rootUrl}}taoTestPreviewUILoader/views/js/previewer/adapter/css/previewNUI.css">
	<script id="amd-loader" data-config="{{rootUrl}}tao/ClientConfig/config?extension=taoTestPreviewUILoader"
		src="{{rootUrl}}taoTestPreviewUILoader/views/js/loader/testPreviewNUI.min.js"
		data-controller="{{controller}}" data-params="{{config}}"></script>
</body>
