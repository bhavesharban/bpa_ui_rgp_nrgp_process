sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("com.ibs.rgpnrgpapproval.controller.MyTaskUI", {
            onInit: function () {
                // BusyIndicator.hide();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("RouteMyTaskUI").attachPatternMatched(this.handleRouteMatched, this);
            }
        });
    });
