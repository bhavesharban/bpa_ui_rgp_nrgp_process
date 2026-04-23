sap.ui.define([
    "sap/ui/core/UIComponent",
    "com/ibs/rgpnrgpinitiator/model/models"
], (UIComponent, models) => {
    "use strict";

    return UIComponent.extend("com.ibs.rgpnrgpinitiator.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");
            this.setModel(models.createPropertyModel(), "oPropertyModel");

            // enable routing
            this.getRouter().initialize();
        }
    });
});