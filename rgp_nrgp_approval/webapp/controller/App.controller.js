sap.ui.define(
    [
        "sap/ui/core/mvc/Controller"
    ],
    function(BaseController) {
      "use strict";
  
      return BaseController.extend("com.ibs.rgpnrgpapproval.controller.App", {
        onInit() {
          // BusyIndicator.show(0);
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteMyTaskUI");
        }
      });
    }
  );
  