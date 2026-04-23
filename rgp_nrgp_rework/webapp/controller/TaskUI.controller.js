sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, BusyIndicator, MessageBox) {
        "use strict";
        var that, oContextModel, oPropModel;
        return Controller.extend("com.ibs.rgpnrgprework.controller.TaskUI", {
            onInit: function () {
                that = this;
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("RouteTaskUI").attachPatternMatched(this.handleRouteMatched, this);
            },
            handleRouteMatched: function (oEvent) {
                oPropModel = this.getOwnerComponent().getModel("oPropertyModel");
                oPropModel.setProperty("/EditableAllFields", true);
                oContextModel = this.getOwnerComponent().getModel("context");

                var oGatePass = {
                    orderTypeDetails: [
                        {
                            "orderTypeCode": "A1",
                            "orderTypeText": "RETURNABLE"
                        },
                        {
                            "orderTypeCode": "A2",
                            "orderTypeText": "NON-RETURNABLE"
                        }
                    ]
                };
                var oGatePassModel = new JSONModel(oGatePass);
                this.getView().setModel(oGatePassModel,"GatePassModel");

                that.readData("/YY1_RGPVendor", "VendorModel", "", [], "YY1_RGPVENDOR_CDS");
                that.readData("/YY1_RGP_PLANT", "PlantModel", "", [], "YY1_RGP_PLANT_CDS");
                that.readData("/YY1_RGP_Purchase_group", "PurchasingGroupModel", "", [], "YY1_RGP_PURCHASE_GROUP_CDS");
                that.readData("/YY1_RGP_Service_Location", "ServiceLocationModel", "", [], "YY1_RGP_SERVICE_LOCATION_CDS");
            },
            onSavePress: function () {
                oPropModel.setProperty("/EnableSave", false);
                oPropModel.setProperty("/EnablePrint", true);
            }, onAddEquipment: function (oEvent) {
                var oModel = this.getView().getModel("context");
                var oData = oModel.getProperty("/equipment_details");
                var slength = oData.length;
                var sEquipmentNo = "Equipment" + slength;
                var oEquipment =
                {
                    equipment_no: sEquipmentNo,
                    equipment_desc: "",
                    equipment_quantity: ""
                }
                oData.push(oEquipment)
                oModel.setProperty("/equipment_details", oData);
                MessageToast.show("Equipment Detail Added");
            },
            onDeleteEquipment: function (oEvent) {
                var oTable = this.getView().byId("equipmentTable");
                var aSelectedItems = oTable.getSelectedItems();
                var oModel = this.getView().getModel("context");
                var aData = oModel.getProperty("/equipment_details");

                aSelectedItems.sort(function (a, b) {
                    return oTable.indexOfItem(b) - oTable.indexOfItem(a);
                });

                aSelectedItems.forEach(function (oItem) {
                    var iIndex = oTable.indexOfItem(oItem);
                    aData.splice(iIndex, 1);
                });
                oModel.setProperty("/equipment_details", aData);
                oTable.removeSelections(true);

            },
            onVendorChange(oEvent){

            },
            openVendorCodeFragment: function () {
      BusyIndicator.show(0);

      var oStandardList;
      if (!this.dialog) {
        this.dialog = sap.ui.xmlfragment("com.ibs.rgpnrgprework.view.fragment.VendorCode", this);
        this.getView().addDependent(this.dialog);
        this.oStandardList = sap.ui.getCore().byId("List_Standard_ItemVen").clone();
      }
      this.dialog.open();
      BusyIndicator.hide();
      
    },
    
    onValueHelpSearchVen: function (oEvent) {
      var sValue = oEvent.getParameter("value")
      var oFilter = new sap.ui.model.Filter("Supplier", sap.ui.model.FilterOperator.Contains, sValue);
      var aFilter = []
      if (sValue != undefined && sValue != '' && sValue != null) {
        aFilter.push(oFilter)
      }

      sap.ui.getCore().byId("selectDialogVen").bindAggregation("items", {
        path: "VendorModel>/results",
        template: this.oStandardList,
        filters: aFilter
      });
       BusyIndicator.hide();

    },
    onValueHelpConfirmVen: async function (oEvent) {
      var sVenNo = oEvent.getSource()._oSelectedItem.getProperty("title");
      var sVenName = oEvent.getSource()._oSelectedItem.getProperty("description");
      this.getView().getModel("context").setProperty("/work_order_details/vendor", sVenNo);
      this.getView().getModel("context").setProperty("/work_order_details/vendor_text", sVenName);
    },
            readData: function (sEntity, modelName, propertyName, filters, oManifestModel) {
                var that = this;
                var oDataModel;

                if (oManifestModel) {
                    oDataModel = this.getOwnerComponent().getModel(oManifestModel);
                } else {
                    oDataModel = this.getView().getModel();
                }

                var aFilters = [];
                if (filters) {
                    aFilters = [filters];
                }

                BusyIndicator.show(0);

                oDataModel.read(sEntity, {
                    filters: aFilters,
                    success: function (oData) {
                        if (modelName === "VendorModel") {
                            BusyIndicator.hide();
                        }

                        var oModel = new JSONModel(oData);
                        oModel.setSizeLimit(10000);
                        that.getView().setModel(oModel, modelName);
                    },
                    error: function (error) {
                        BusyIndicator.hide();
                        MessageBox.error("Error in loading the Value Help");
                    }
                });
            }
        });
    });
