sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/format/DateFormat",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/ui/core/BusyIndicator",
  "sap/m/MessageBox"

], (Controller, DateFormat, JSONModel, MessageToast, BusyIndicator, MessageBox) => {
  "use strict";
  var that, oPropModel, location, etag, oDataModel, gpnoModel,requestType;
  var bFlag;
  return Controller.extend("com.ibs.rgpnrgpinitiator.controller.MasterPage", {
    onInit() {
      that = this
      oDataModel = this.getOwnerComponent().getModel("zicds_BTP_9003_P01");
      oPropModel = this.getOwnerComponent().getModel("oPropertyModel");

      that.readData("/YY1_RGPVendor", "VendorModel", "", [], "YY1_RGPVENDOR_CDS");
      that.readData("/YY1_RGP_PLANT", "PlantModel", "", [], "YY1_RGP_PLANT_CDS");
      that.readData("/YY1_RGP_Purchase_group", "PurchasingGroupModel", "", [], "YY1_RGP_PURCHASE_GROUP_CDS");
      that.readData("/YY1_RGP_Service_Location", "ServiceLocationModel", "", [], "YY1_RGP_SERVICE_LOCATION_CDS");
      // that.readData("/YY1_RGPVendor", "VendorModel", "", [], "YY1_RGPVENDOR_CDS");


      this.setBlankJson();
      // this.PrepareActivatePost()
      var gatePassModel = that.getOwnerComponent().getModel("GatePassModel").getData();
      // this.mockDataJson();
      var gpNo = 'AR00000034'
      var oFilter = new sap.ui.model.Filter("gpno", "EQ", gpNo)
      // this.readData("/zicds_BTP_9003_P01","OrderNoModel","",[oFilter],"zicds_BTP_9003_P01");
    },
    handleChange: function () {

    },
    convertDate(dDate) {
            var dDate = new Date(dDate);
            var fullYear = dDate.getFullYear();
            var Month = ("00" + (dDate.getMonth() + 1)).slice(-2);
            var Date = ("00" + (dDate.getDate() + 1)).slice(-2);
 
            var sFullDate = fullYear + "-" + Month + "-" + Date;
 
            return sFullDate;
 
      },
      // formatDate:function(inputDate){
      //   let parts = inputDate.split("/"); // ["08", "25", "25"]
      //   let month = parts[0];
      //   let day = parts[1];
      //   let year = parts[2];

      
      //   if (year.length === 2) {
      //     year = "20" + year;
      //   }
      //   return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
      // },
    onPlantchange: function (oEvent) {
      // var plant = oEvent.getSource().getSelectedItem().getBindingContext("GatePassModel").getObject().plant_name;
      var plantName = oEvent.getSource().getSelectedItem().getProperty('additionalText')
      this.getView().getModel("BlankJsonModel").setProperty('/work_order_details/plant_text', plantName);
    },
    onPurchasingGroup: function (oEvent) {
      var purchasingGroup = oEvent.getSource().getSelectedItem().getProperty('additionalText')
      this.getView().getModel("BlankJsonModel").setProperty('/work_order_details/purchasing_group_text', purchasingGroup);
    },
    onLocationChange: function (oEvent) {
      var serviceLocation = oEvent.getSource().getSelectedItem().getProperty('additionalText')
      this.getView().getModel("BlankJsonModel").setProperty('/work_order_details/service_location_text', serviceLocation);
    },
    onOrderTypeChange: function (oEvent) {
      var orderType = oEvent.getSource().getSelectedItem().getProperty('additionalText')
      this.getView().getModel("BlankJsonModel").setProperty('/work_order_details/order_type_text', orderType);
    },
    onVendorChange: function (oEvent) {
      var vendorName = oEvent.getSource().getSelectedItem().getProperty('additionalText');
      this.getView().getModel("BlankJsonModel").setProperty('/work_order_details/vendor_text', vendorName);
    },
    onProbableDateChange: function (oEvent) {
      var oDP = oEvent.getSource();
      var dDate=oEvent.getParameter('value');
      let dateObj = new Date(dDate);
      dateObj.setDate(dateObj.getDate() + 1);
      let formattedDate = dateObj.toISOString().split("T")[0];
      console.log(formattedDate);
      var bValid = oEvent.getParameter("valid");
      if (bValid) {
				oDP.setValueState(sap.ui.core.ValueState.None);
        this.getView().getModel("BlankJsonModel").setProperty('/work_order_details/probable_date', formattedDate);
			} else {
				oDP.setValueState(sap.ui.core.ValueState.Error);
			}
    },
    onDisplaySelect: function (oEvent) {
      // oPropModel.setProperty("/VisOrderIn", false);
      oPropModel.setProperty("/OrderInEdit", true);
      oPropModel.setProperty("/EnableSubmit", false);
      oPropModel.setProperty("/EnableUpdate", false);
      oPropModel.setProperty("/VisGeneralTab", true);
      oPropModel.setProperty("/EditableAllFields", false);
      this.getView().byId('radioOption1').setSelected(false);
      this.getView().byId('radioOption2').setSelected(false);

    },
    onRadioButtonSelect: function (oEvent) {
      if (oEvent.getSource().getSelectedIndex() === 0) {
        this.setBlankJson();
        requestType="CREATE"
        // oPropModel.setProperty("/VisOrderIn", false);
        oPropModel.setProperty("/OrderInEdit", false);
        oPropModel.setProperty("/EnableSubmit", true);
        oPropModel.setProperty("/EnableUpdate", false);
        oPropModel.setProperty("/VisGeneralTab", false);
        oPropModel.setProperty("/EditableAllFields", true);
        this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/RGP_order_no", '');

      } else if (oEvent.getSource().getSelectedIndex() === 1) {
        requestType="UPDATE"
        //   this.setBlankJson();
        // oPropModel.setProperty("/VisOrderIn", true);
        oPropModel.setProperty("/OrderInEdit", true);
        oPropModel.setProperty("/EnableSubmit", false);
        oPropModel.setProperty("/EnableUpdate", true);
        oPropModel.setProperty("/VisGeneralTab", false);
        oPropModel.setProperty("/EditableAllFields", true);
      }
    },
    onAddEquipment: function (oEvent) {
      var oModel = this.getView().getModel("BlankJsonModel");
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
      var oModel = this.getView().getModel("BlankJsonModel");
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
    onSubmitPress: function () {
      var oPayload = that.getUpdatedPayload();
      var oHanaPayload = that.getHanaPayload(oPayload);
      that.PostWorkOrderDetails(oPayload);
    },
    onUpdatePress:async()=>{
      var oPayload = that.getUpdatedPayload();
      var oHanaPayload = that.getHanaPayload(oPayload);
      that.updateWorkOrderDetails(oHanaPayload, oPayload);
    },
    PrepareActivatePost: function (sToken, fName, location, etag) {
      const that = this;
      const url =
        that._getRuntimeBaseURL() +
        "/sap/opu/odata4/sap/zisb_btp_9003_v4/srvd/sap/zisrvd_btp_9003/0001/" +
        location +
        "/com.sap.gateway.srvd.zisrvd_btp_9003.v0001." +
        fName;

      return $.ajax({
        url: url,
        type: "POST",
        headers: {
          "x-csrf-token": sToken,
          "If-Match": etag,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        success: function (data) {
          if (data && data.gpno) {
            console.log(fName + " step gpno:", data.gpno);
            return data.gpno;
          }
          console.log(fName + " step success (no gpno in response)");
          return true;
        },
        error: function (xhr, status, error) {
          console.error("Error in " + fName + " step:", error);
        }
      });
    },
    PostWorkOrderDetails: function (oPayload) {
      const that = this;

      $.ajax({
        url:
          that._getRuntimeBaseURL() +
          "/sap/opu/odata4/sap/zisb_btp_9003_v4/srvd/sap/zisrvd_btp_9003/0001/zicds_BTP_9003_P01",
        type: "GET",
        headers: { "x-csrf-token": "Fetch" },
        success: function (data, textStatus, xhr) {
          const sToken = xhr.getResponseHeader("x-csrf-token");
          if (!sToken) {
            MessageBox.error("CSRF Token not found!");
            return;
          }
          console.log("oPayload:"+oPayload )
          var payload=that.getHanaPayload(oPayload);
          var oHeaderPayload=JSON.stringify(payload);

               //   var oHeaderPayload= JSON.stringify({
                //   "gpno":"",
                //   "approval_status": "PENDING",
                //   "description": "desc",
                //   "order_type": "A1",
                //   "plant": "API1",
                //   "purchase_group": "P02",
                //   "quanity": 10,
                //   "return_date": "2025-08-20",
                //   "rgp_description": "desvc",
                //   "sercv_loc": "API1",
                //   "tentative_cost": "1000",
                //   "vendor_code": "1005233",
                //   "_item": [
                //     {
                //       "equipment_no": "Equipment1",
                //       "equipment_name": "Excavator",
                //       "quanity": 2.5
                //     },
                //     {
                //       "equipment_no": "Equipment2",
                //       "equipment_name": "Concrete Mixer",
                //       "quanity": 1
                //     }
                //   ]
                // });

          // oHeaderPayload = JSON.stringify(oHanaPayload);
          console.log("payload: " + oHeaderPayload);

          $.ajax({
            url:
              that._getRuntimeBaseURL() +
              "/sap/opu/odata4/sap/zisb_btp_9003_v4/srvd/sap/zisrvd_btp_9003/0001/zicds_BTP_9003_P01",
            type: "POST",
            data: oHeaderPayload,
            headers: {
              "x-csrf-token": sToken,
              "Content-Type": "application/json"
            },
            success: function (result, textStatus, xhr) {
              var location = xhr.getResponseHeader("location");
              var etag = xhr.getResponseHeader("etag");

              // Step 4: Call Prepare → Activate
              that.PrepareActivatePost(sToken, "Prepare", location, etag)
                .done(function () {
                  that.PrepareActivatePost(sToken, "Activate", location, etag)
                    .done(function (data) {
                      if (data && data.gpno) {
                        console.log("GP No from Activate:", data.gpno);

                        that.getXCSRFToken(data.gpno,requestType);
                      } else {
                        MessageBox.error("Activate successful but gpno not returned");
                      }

                      // that.getXCSRFToken(gpno,requestType);
                    })
                    .fail(function () {
                      MessageBox.error("Activate step failed");
                    });
                })
                .fail(function () {
                  MessageBox.error("Prepare step failed");
                });
            },
            error: function () {
              MessageBox.error("Error while posting data in S/4HANA");
            }
          });
        },
        error: function () {
          MessageBox.error("Error fetching CSRF Token");
        }
      });
    },
    updateWorkOrderDetails: async function (oHanaPayload, oPayload) {
      $.ajax({
        url:
          that._getRuntimeBaseURL() +
          "/sap/opu/odata4/sap/zisb_btp_9003_v4/srvd/sap/zisrvd_btp_9003/0001/zicds_BTP_9003_P01",
        type: "GET",
        headers: { "x-csrf-token": "Fetch" },
        success: function (data, textStatus, xhr) {
          const sToken = xhr.getResponseHeader("x-csrf-token");
          if (!sToken) {
            MessageBox.error("CSRF Token not found!");
            return;
          }
    
      var payload=that.getHanaPayload(oPayload);
      var gpno=payload.gpno||"";
      var oHanaPayload=JSON.stringify(payload);
      $.ajax({
            url:
              that._getRuntimeBaseURL() +
              "/sap/opu/odata4/sap/zisb_btp_9003_v4/srvd/sap/zisrvd_btp_9003/0001/zicds_BTP_9003_P01/com.sap.gateway.srvd.zisrvd_btp_9003.v0001.updatergp",
            type: "POST",
            data: oHanaPayload,
            headers: {
              "x-csrf-token": sToken,
              "Content-Type": "application/json"
            },
            success: function (result, textStatus, xhr) {
            BusyIndicator.hide(0);
            that.getXCSRFToken(gpno,requestType);

            MessageBox.success(
              "Work Order details of Order No " + gpno + " has been Updated Successfully",
              {
                actions: [MessageBox.Action.OK],
                emphasizedAction: MessageBox.Action.OK,
                onClose: function (sAction) {
                  if (sAction === "OK") {
                    that.setBlankJson();
                  }
                },
              }
            );
            },
            error: function () {
              MessageBox.error("Error while posting data in S/4HANA");
            }
          }) 
        }
      })

    },
    getXCSRFToken: function (gpno,requestType) {
      try {
        BusyIndicator.show(0);

        jQuery.ajax({
          type: "GET",
          url:
            that._getRuntimeBaseURL() +
            "/sap_process_automation_service/public/spa/commons/v1/xsrf-token",
          method: "GET",
          async: false,
          headers: {
            "X-CSRF-Token": "Fetch",
          },
          success: function (odata, response, data, textStatus, jqXHR) {
            BusyIndicator.hide(0);
            try {
              var acs_token = data.getResponseHeader("X-CSRF-Token");
              if(requestType==='CREATE'){
              that.TriggerWorkOrderProcess(gpno, acs_token);
              }
              if(requestType==='UPDATE'){
              that.PatchWorkflowDetails(gpno,acs_token);
              }
            } catch (innerError) {
              // console.error("Error extracting token or triggering process:", innerError);
              MessageBox.error("Error extracting token or triggering process:", innerError);
            }
          },
          error: function (error) {
            BusyIndicator.hide(0);
            MessageBox.error("Error while fetching workflow CSRF token:", error);
          }
        });

      } catch (e) {
        BusyIndicator.hide(0);
        console.error("Unexpected error in getXCSRFToken:", e);
      }
    },
    TriggerWorkOrderProcess: function (gpno, acs_token) {
      try {
        that.getView().getModel("BlankJsonModel").setProperty("/work_order_details/RGP_order_no", gpno);
        var oPayload = that.getUpdatedPayload();

        BusyIndicator.show(0);

        jQuery.ajax({
          type: "POST",
          contentType: "application/json",
          async: true,
          headers: {
            "X-CSRF-Token": acs_token,
          },
          url: that._getRuntimeBaseURL() +
            "/sap_process_automation_service/public/workflow/rest/v1/workflow-instances",
          data: JSON.stringify({
            definitionId: "in30.aarti-dev-tz7tox3n.rgpandnrgpprocess.rGPNRGPProcess",
            context: oPayload,
          }),
          success: function (odata, response, data, textStatus, jqXHR, oEvent) {
            BusyIndicator.hide(0);

            MessageBox.success(
              "Work Order details " + gpno + " initiated for approval",
              {
                actions: [MessageBox.Action.OK],
                emphasizedAction: MessageBox.Action.OK,
                onClose: function (sAction) {
                  if (sAction === "OK") {
                    that.setBlankJson();
                  }
                },
              }
            );
          },
          error: function (error) {
            BusyIndicator.hide(0);

            var errorMessage = "An error occurred.";
            if (error?.responseJSON?.error?.details?.length > 0) {
              errorMessage =
                error.responseJSON.error.details[0].message || errorMessage;
            }

            console.error("Error triggering workflow instance:", error);
            MessageBox.error(errorMessage);
          }
        });

      } catch (e) {
        BusyIndicator.hide(0);
        console.error("Unexpected error in TriggerWorkOrderProcess:", e);
        MessageBox.error("Unexpected error while triggering the work order process.");
      }
    },
    PatchWorkflowDetails(gpno, acs_token){

    },
    getHanaPayload: function (oPayload) {
     var oWorkDetails = oPayload.work_order_details || {};
          var aItem = (oPayload.equipment_details || []).map(function (e) {
            return {
              equipment_no: e.equipment_no || "",
              equipment_name: e.equipment_desc || "",
              quanity: parseInt(e.equipment_quantity) || 0.0
            };
          });

     var oHeaderPayload ={
            "gpno": oWorkDetails.RGP_order_no || "",
            "order_type": oWorkDetails.order_type || "",
            "plant": oWorkDetails.plant || "",
            "description": oWorkDetails.description || "",
            "purchase_group": oWorkDetails.purchasing_group|| "",   
            "sercv_loc": oWorkDetails.service_location || "",            
            "tentative_cost": oWorkDetails.tentative_cost || "",
            "vendor_code": oWorkDetails.vendor || "",     
            "return_date": oWorkDetails.probable_date || "",
            "rgp_description": oWorkDetails.assignment_description || "",
            "quanity": parseFloat(oWorkDetails.quantity)|| 0,
            "approval_status": "PENDING",
            "_item": aItem
          };

          console.log("getHanapayload: " + oHeaderPayload);
          return oHeaderPayload;
    },
    openVendorCodeFragment: function () {
      BusyIndicator.show(0);

      var oStandardList;
      if (!this.venDialog) {
        this.venDialog = sap.ui.xmlfragment("com.ibs.rgpnrgpinitiator.view.fragment.VendorCode", this);
        this.getView().addDependent(this.venDialog);
        this.oStandardList = sap.ui.getCore().byId("List_Standard_ItemVen").clone();
      }
      this.venDialog.open();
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
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/vendor", sVenNo);
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/vendor_text", sVenName);
    },
    openOrderNoFragment: function () {
      // that.readDataCall();
      BusyIndicator.show(0);

      var oStandardList;
      if (!this.orderDialog) {
        this.orderDialog = sap.ui.xmlfragment("com.ibs.rgpnrgpinitiator.view.fragment.OrderNo", this);
        this.getView().addDependent(this.orderDialog);
        this.oStandardList = sap.ui.getCore().byId("List_Standard_ItemOrderNo").clone();
      }
      this.orderDialog.open();
      var sFilter = "?$filter=gpno ne ''";

      that.getWorkOrderDetails(sFilter, 'zicds_BTP_9003_P01', 'gpnoModel')
      // sap.ui.getCore().byId("selectDialogOrder").bindAggregation("items", {
      //     path: "zicds_BTP_9003_P01>/zicds_BTP_9003_P01",
      //     template: that.oStandardList
      // });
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
      var oHeaderDetails = that.getView().getModel('orderHeaderModel').getData().value[0];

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

      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/vendor", oHeaderDetails.vendor_code);
      var vendorData = this.getView().getModel("VendorModel").getData() || [];
      var oVendorRecord = vendorData.results.filter(item => item.vendor === oHeaderDetails.Supplier)[0] || "";
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/vendor_text", oVendorRecord.BPSupplierName);

      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/tentative_cost", oHeaderDetails.tentative_cost);
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/assignment_description", oHeaderDetails.rgp_description);
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/quantity", oHeaderDetails.quanity);
      var sDate = oHeaderDetails.return_date; // "2025-08-01"

      // var oDate = sap.ui.core.format.DateFormat.getDateInstance({
      //   pattern: "yyyy-MM-dd"
      // }).parse(sDate);
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/probable_date", sDate);
     

      await that.getWorkOrderDetails(sFilter, 'zicds_BTP_9003_P02', 'orderEquipmentModel');
      var aEquipmentDetails = that.getView().getModel('orderEquipmentModel').getData().value||[];
      var aEquipmentData = aEquipmentDetails.map(function (item) {
      return {
          equipment_no: item.equipment_no,
          equipment_desc: item.equipment_name,   
          equipment_quantity: item.quanity       
      };
    });
    that.getView().getModel("BlankJsonModel").setProperty("/equipment_details", aEquipmentData);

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

      // } catch (e) {
      //   BusyIndicator.hide(0);
      //   console.error("Unexpected error while fetching data of work orders details :", e);
      // }
    },
    getUpdatedPayload: function () {
      var oUpdatedPayload = this.getView().getModel("BlankJsonModel").getData();
      return oUpdatedPayload;

    },
    _getRuntimeBaseURL: function () {
      var appId = this.getOwnerComponent().getManifestEntry("/sap.app/id");
      var appPath = appId.replaceAll(".", "/");
      var appModulePath = jQuery.sap.getModulePath(appPath);

      return appModulePath;
    },
    setBlankJson: function () {
      var oBlankObject = {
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