/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"comibs/rgp_nrgp_rework/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
