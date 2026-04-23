/*global QUnit*/

sap.ui.define([
	"comibs/rgp_nrgp_rework/controller/TaskUI.controller"
], function (Controller) {
	"use strict";

	QUnit.module("TaskUI Controller");

	QUnit.test("I should test the TaskUI controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
