sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/format/DateFormat",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/ui/core/BusyIndicator",
  "sap/m/MessageBox"
], (Controller, DateFormat, JSONModel, MessageToast, BusyIndicator, MessageBox) => {
  "use strict";

    var that, oPropModel, location, etag, oDataModel, gpnoModel;
    return Controller.extend("com.ibs.rgpnrgpreceiptstage.controller.View1", {
        onInit() {
          that = this
      oDataModel = this.getOwnerComponent().getModel("zicds_BTP_9003_P01");
      oPropModel = this.getOwnerComponent().getModel("oPropertyModel");
      that.setBlankJson();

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
      this.getView().setModel(oGatePassModel, "GatePassModel");

      that.readData("/YY1_RGPVendor", "VendorModel", "", [], "YY1_RGPVENDOR_CDS");
      that.readData("/YY1_RGP_PLANT", "PlantModel", "", [], "YY1_RGP_PLANT_CDS");
      that.readData("/YY1_RGP_Purchase_group", "PurchasingGroupModel", "", [], "YY1_RGP_PURCHASE_GROUP_CDS");
      that.readData("/YY1_RGP_Service_Location", "ServiceLocationModel", "", [], "YY1_RGP_SERVICE_LOCATION_CDS");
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
          // BusyIndicator.hide();

          var oModel = new JSONModel(oData);
          oModel.setSizeLimit(10000);
          that.getView().setModel(oModel, modelName);
        },
        error: function (error) {
          BusyIndicator.hide();
          MessageBox.error("Error in loading the Value Help");
        }
      });
    },
    openOrderNoFragment: function () {
      // that.readDataCall();
      // BusyIndicator.show(0);

      var oStandardList;
      if (!this.dialog) {
        this.dialog = sap.ui.xmlfragment("com.ibs.rgpnrgpreceiptstage.view.fragment.OrderNo", this);
        this.getView().addDependent(this.dialog);
        this.oStandardList = sap.ui.getCore().byId("List_Standard_ItemOrderNo").clone();
      }
      this.dialog.open();
      var sFilter = "?$filter=gpno ne ''";

      that.getWorkOrderDetails(sFilter, 'zicds_BTP_9003_P01', 'gpnoModel')
    },
    onValueHelpSearchOrder: function (oEvent) {
      var sValue = oEvent.getParameter("value")
      var oFilter = new sap.ui.model.Filter("gpno", sap.ui.model.FilterOperator.Contains, sValue);
      var aFilter = []
      if (sValue != undefined && sValue != '' && sValue != null) {
        aFilter.push(oFilter)
      }

      sap.ui.getCore().byId("selectDialogOrder").bindAggregation("items", {
        path: "gpnoModel>/value",
        template: this.oStandardList,
        filters: aFilter
      });

    },
    onValueHelpConfirmOrder: async function (oEvent) {
      var sGPNo = oEvent.getSource()._oSelectedItem.getProperty("title");
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/RGP_order_no", sGPNo);
      var sFilter = "?$filter=gpno eq '" + sGPNo + "'";
      await that.getWorkOrderDetails(sFilter, 'zicds_BTP_9003_P01', 'orderHeaderModel');
      await that.getWorkOrderDetails(sFilter, 'zicds_BTP_9003_P02', 'orderEquipmentModel');
      var oHeaderDetails = that.getView().getModel('orderHeaderModel').getData().value[0];
      var aEquipmentDetails = that.getView().getModel('orderEquipmentModel').getData().value||[];
      var aEquipmentData = aEquipmentDetails.map(function (item) {
      return {
          equipment_no: item.equipment_no,
          equipment_desc: item.equipment_name,   
          equipment_quantity: item.quanity       
      };
    });
    that.getView().getModel("BlankJsonModel").setProperty("/equipment_details", aEquipmentData);
      console.log(oHeaderDetails);
      console.log(aEquipmentData);

      var orderType = this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/order_type", oHeaderDetails.order_type);
      var orderTypeData = this.getView().getModel("GatePassModel").getData() || [];
      var oRecord = orderTypeData.orderTypeDetails.filter(item => item.orderTypeCode === oHeaderDetails.order_type)[0] || "";
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/order_type_text", oRecord.orderTypeText);

      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/plant", oHeaderDetails.plant);
      var plantdata = this.getView().getModel("PlantModel").getData() || [];
      var oRecord = plantdata.results.filter(item => item.Plant === oHeaderDetails.plant)[0] || "";
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/plant_text", oRecord.PlantName);

      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/description", oHeaderDetails.description);

      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/purchasing_group", oHeaderDetails.purchase_group);
      var purchasingGroupdata = this.getView().getModel("PurchasingGroupModel").getData() || [];
      var opurchasingGroupRecord = purchasingGroupdata.results.filter(item => item.purchasing_group === oHeaderDetails.PurchasingGroup)[0] || "";
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/purchasing_group_text", opurchasingGroupRecord.PurchasingGroupName);

      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/service_location", oHeaderDetails.sercv_loc);
      var serviceLocationdata = this.getView().getModel("ServiceLocationModel").getData() || [];
      var oServiceLocationRecord = serviceLocationdata.results.filter(item => item.service_location === oHeaderDetails.Plant)[0] || "";
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/service_location_text", oServiceLocationRecord.ServiceLocation);

      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/tentative_cost", oHeaderDetails.tentative_cost);
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/vendor", oHeaderDetails.vendor_code);
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/assignment_description", oHeaderDetails.rgp_description);
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/quantity", oHeaderDetails.quanity);
      var sDate = oHeaderDetails.return_date; // "2025-08-01"

      var oDate = sap.ui.core.format.DateFormat.getDateInstance({
        pattern: "yyyy-MM-dd"
      }).parse(sDate);
      // this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/probable_date", oDate);
      // ----------------------------------------------------------------------------------------------

    },
    getWorkOrderDetails: function (sFilter, entityName, sModelName) {
      // try {
      BusyIndicator.show(0);

      jQuery.ajax({
        type: "GET",
        url:
          that._getRuntimeBaseURL() +
          "/sap/opu/odata4/sap/zisb_btp_9003_v4/srvd/sap/zisrvd_btp_9003/0001/" + entityName + sFilter,
        method: "GET",
        async: false,
        headers: {
          "X-CSRF-Token": "Fetch",
        },
        success: async function (odata, response, data, textStatus, jqXHR) {
          BusyIndicator.hide();
          var data = odata;
          var oModel1 = new JSONModel(data);
          that.getView().setModel(oModel1, sModelName);

        },
        error: function (error) {
          BusyIndicator.hide();
          MessageBox.error("Error while fetching data for value help:", error);
        }
      });
    },
    _getRuntimeBaseURL: function () {
      var appId = this.getOwnerComponent().getManifestEntry("/sap.app/id");
      var appPath = appId.replaceAll(".", "/");
      var appModulePath = jQuery.sap.getModulePath(appPath);

      return appModulePath;
    },
    setBlankJson() {
      var oBlankObject =
      {
        "work_order_details": {
          "RGP_order_no": "",
          "description": "",
          "plant": "",
          "plant_text": "",
          "service_location": "",
          "service_location_text": "",
          "order_type": "",
          "order_type_text": "",
          "vendor": "",
          "vendor_text": "",
          "tentative_cost": "",
          "assignment_description": "",
          "quantity": "",
          "probable_date": "",
          "DC_no": "",
          "vehicle_no": "",
          "gate_entry_no": "",
          "gate_entry_date": "",
          "date_of_receipt": "",
          "gr_quantity": "",
          "remaining_quantity": "",
          "vendor_address_no": "",
          "DC_created_by": "",
          "RGP_creation_date": "",
          "RGP_created_by": "",
          "RGP_approve_date": "",
          "RGP_approver": "",
          "DC_creation_date": "",
          "purchasing_group": "",
          "purchasing_group_text": ""
        },
        "equipment_details": [
          // {
          //     "equipment_no": "",
          //     "equipment_desc": "",
          //     "equipment_quantity": ""
          // }
        ]
      }
      var oBlankModel = new JSONModel(oBlankObject);
      this.getView().setModel(oBlankModel, "BlankJsonModel");
    }
    });
});