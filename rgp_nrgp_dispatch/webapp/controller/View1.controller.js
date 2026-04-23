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
  return Controller.extend("com.ibs.rgpnrgpdispatch.controller.View1", {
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
    onRadioButtonSelect: function (oEvent) {
      if (oEvent.getSource().getSelectedIndex() === 0) {
        this.setBlankJson();
        // oPropModel.setProperty("/VisOrderIn", false);
        oPropModel.setProperty("/OrderInEdit", true);
        oPropModel.setProperty("/EditableAllFields", true);
        this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/RGP_order_no", '');

      } else if (oEvent.getSource().getSelectedIndex() === 1) {
        //   this.setBlankJson();
        // oPropModel.setProperty("/VisOrderIn", true);
        oPropModel.setProperty("/OrderInEdit", true);
        oPropModel.setProperty("/EditableAllFields", false);
      }
    },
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
    // onPrintPress: function () {
    //   var oData = this.getView().getModel("BlankJsonModel").getData();
    //   var wo = oData.work_order_details;
    //   var eqList = oData.equipment_details;

    //   // Build equipment table rows
    //   var sTableRows = "";
    //   eqList.forEach(function (item, index) {
    //     sTableRows += `
    //         <tr>
    //             <td>${index + 1}</td>
    //             <td>${item.equipment_desc || ""}</td>
    //             <td>${item.equipment_quantity || ""}</td>
    //             <td>${wo.tentative_cost || ""}</td>
    //             <td></td>
    //         </tr>
    //     `;
    //   });

    //   // Prepare HTML
    //   var sHtml = `
    //     <html>
    //     <head>
    //         <title>Gate Pass / Challan</title>
    //         <style>
    //             body { font-family: Arial; font-size: 12px; margin: 0; padding: 0; }
    //             .page {
    //                 border: 2px solid black;
    //                 padding: 20px;
    //                 margin: 10px;
    //             }
    //             h2 { text-align: center; }
    //             table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    //             th, td { border: 1px solid #000; padding: 6px; text-align: left; }
    //             .header { text-align: center; font-size: 14px; font-weight: bold; }
    //             .subheader { text-align: center; margin-bottom: 10px; font-size: 10px; }
    //             .header-row { display: flex; align-items: center; }
    //             .header-row img { height: 60px; margin-right: 20px; }
    //             .company-info { flex: 1; text-align: center; }
    //         </style>
    //     </head>
    //     <body>
    //         <div class="page">
    //             <div class="header-row">
    //                 <img src="../img/logo.jpg" alt="Company Logo">
    //                 <div class="company-info">
    //                     <div class="header">AARTI PHARMALABS LIMITED</div>
    //                     <div class="subheader">
    //                         Admin : 204, Udyog Kshetra, 2nd Floor, Mulund Goregaon Link Road, Mulund (West), Mumbai, Maharashtra, INDIA
    //                     </div>
    //                 </div>
    //             </div>

    //             <h2>RETURNABLE GATE PASS / CHALLAN</h2>

    //             <table>
    //                 <tr>
    //                     <td colspan="3">
    //                         <b>TO:</b><br>
    //                         ${wo.vendor_text || ""}<br>
    //                         ${wo.vendor_address_no || ""}<br>
    //                         GSTN: ${wo.gstn || ""}
    //                     </td>
    //                     <td colspan="2" style="text-align:right">
    //                         SR No: ${wo.RGP_order_no || ""}<br>
    //                         Date: ${wo.RGP_creation_date || ""}<br>
    //                         Vehicle No: ${wo.vehicle_no || ""}
    //                     </td>
    //                 </tr>
    //             </table>

    //             <table>
    //                 <thead>
    //                     <tr>
    //                         <th>SNO</th>
    //                         <th>Description of Goods</th>
    //                         <th>Quantity</th>
    //                         <th>Value</th>
    //                         <th>Remarks</th>
    //                     </tr>
    //                 </thead>
    //                 <tbody>
    //                     ${sTableRows}
    //                 </tbody>
    //             </table>
    //         </div>
    //     </body>
    //     </html>
    // `;

    //   // Open new window and trigger print
    //   var win = window.open("", "_blank", "width=800,height=600");
    //   win.document.open();
    //   win.document.write(sHtml);
    //   win.document.close();
    //   win.onload = function () {
    //     win.print();
    //   };
    // },

    onPrintPress: function () {
    var oData = this.getView().getModel("BlankJsonModel").getData();
    var wo = oData.work_order_details || {};
    var eqList = oData.equipment_details || [];

    // Build equipment table rows (Gate Pass)
    var sTableRows = "";
    eqList.forEach(function (item, index) {
        sTableRows += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.equipment_desc || ""}</td>
                <td>${item.equipment_quantity || ""}</td>
                <td>${wo.tentative_cost || ""}</td>
                <td></td>
            </tr>`;
    });

    // Prepare HTML with 2 pages
    var sHtml = `
        <html>
        <head>
            <title>Gate Pass / Challan</title>
            <style>
                @media print {
                    body {
                        -webkit-print-color-adjust: exact;
                        margin: 0;
                        padding: 0;
                    }
                    .page {
                        page-break-after: always;
                    }
                }
                body {
                    font-family: Arial, sans-serif;
                    font-size: 12px;
                }
                .page {
                    border: 2px solid black;
                    padding: 20px;
                    margin: 10px;
                }
                h2 {
                    text-align: center;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 10px;
                }
                th, td {
                    border: 1px solid #000;
                    padding: 6px;
                    text-align: left;
                }
                .header {
                    text-align: center;
                    font-size: 14px;
                    font-weight: bold;
                }
                .subheader {
                    text-align: center;
                    margin-bottom: 10px;
                    font-size: 10px;
                }
                .header-row {
                    display: flex;
                    align-items: center;
                }
                .header-row img {
                    height: 60px;
                    margin-right: 20px;
                }
                .company-info {
                    flex: 1;
                    text-align: center;
                }
                .footer {
                    margin-top: 20px;
                    font-size: 10px;
                }
            </style>
        </head>
        <body>
            <!-- PAGE 1 : Gate Pass / Challan -->
            <div class="page">
                <div class="header-row">
                    <img src="../img/logo.jpg" alt="Company Logo">
                    <div class="company-info">
                        <div class="header">AARTI PHARMALABS LIMITED</div>
                        <div class="subheader">
                            Admin: 204, Udyog Kshetra, 2nd Floor, Mulund Goregaon Link Road, Mulund (West), Mumbai, Maharashtra, India<br>
                            Tel: 022 49146315 Fax: 2565 3324 CIN: U24100GJ2019PLC110694<br>
                            Regd: Plot No 22-C/1 & 22 C/2, 1st Phase, GIDC, Dist:Valsad,Vapi
                        </div>
                        <div class="subheader">
                            Plant:AARTI PHARMALAB LTD, MIDC, TARAPUR, PALGHAR
                        </div>

                    </div>
                </div>

                <h2>RETURNABLE GATE PASS / CHALLAN</h2>

                <table>
                    <tr>
                        <td colspan="3">
                            <b>TO:</b><br>
                            ${wo.vendor_text || ""}<br>
                            ${wo.vendor_address_no || ""}<br>
                            GSTN: ${wo.gstn || ""}
                        </td>
                        <td colspan="2" style="text-align:right">
                            SR No: ${wo.RGP_order_no || ""}<br>
                            Date: ${wo.probable_date || ""}<br>
                            Vehicle No: ${wo.vehicle_no || ""}
                        </td>
                    </tr>
                </table>

                <table>
                    <thead>
                        <tr>
                            <th>SNO</th>
                            <th>Description of Goods</th>
                            <th>Quantity</th>
                            <th>Value</th>
                            <th>Remarks</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sTableRows}
                    </tbody>
                </table>
            </div>

            <!-- PAGE 2 : As per your shared screenshot -->
            <div class="page">
                <div class="header-row">
                    <img src="../img/logo.jpg" alt="Company Logo">
                    <div class="company-info">
                        <div class="header">AARTI PHARMALABS LTD</div>
                        <div class="subheader">
                            Admin: 204, Udyog Kshetra, 2nd Floor, Mulund Goregaon Link Road, Mulund (West), Mumbai, Maharashtra, India<br>
                            Tel: 022 49146315 Fax: 2565 3324 CIN: U24100GJ2019PLC110694<br>
                            Regd: Plot No 22-C/1 & 22 C/2, 1st Phase, GIDC, Dist:Valsad,Vapi
                        </div>
                        <div class="subheader">
                            Plant:AARTI PHARMALAB LTD, MIDC, TARAPUR, PALGHAR
                        </div>
                    </div>
                </div>

                <table>
                    <tr>
                        <td><b>FROM :</b> TAR-4 BLOCK-II</td>
                        <td style="text-align:right"><b>Date :</b> ${wo.RGP_creation_date || ""}</td>
                    </tr>
                </table>

                <p><b>To : Store</b></p>
                <p>Request for Preparation of Gate Pass / Delivery Challan for Sending the Material Out of the Factory</p>

                <table>
                    <thead>
                        <tr>
                            <th>SN</th>
                            <th>DESCRIPTION OF MATERIAL</th>
                            <th>QTY</th>
                            <th>Value</th>
                            <th>Reason</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sTableRows}
                    </tbody>
                </table>

                <p><b>NATURE OF TRANSFER</b> : Returnable</p>
                <p><b>NAME & ADDRESS OF THE PARTY WHOM MATERIAL IS TO BE SENT</b></p>
                <p>
                    LMASTI Mamta Steels G.I.D.C., VAPI<br>
                    VAPI Gujarat 396195 India<br>
                    GSTN No: 24AAFEM1316K1ZK
                </p>
            </div>
        </body>
        </html>`;

    // Open new window and trigger print
    var win = window.open("", "_blank", "width=800,height=600");
    win.document.open();
    win.document.write(sHtml);
    win.document.close();
    win.onload = function () {
        win.print();
        // Optional: auto close window
        win.onafterprint = () => win.close();
    };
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
    openVendorCodeFragment: function () {
      BusyIndicator.show(0);

      var oStandardList;
      if (!this.vendorDialog) {
        this.vendorDialog = sap.ui.xmlfragment("com.ibs.rgpnrgpdispatch.view.fragment.VendorCode", this);
        this.getView().addDependent(this.vendorDialog);
        this.oStandardList = sap.ui.getCore().byId("List_Standard_ItemVen").clone();
      }
      this.vendorDialog.open();
      BusyIndicator.hide();

    },
    onVenValueHelpClose(){
      this.vendorDialog.close();
    },
    onValueHelpSearchVen: function (oEvent) {
      var sValue = oEvent.getParameter("value")
      var oFilter = new sap.ui.model.Filter("Supplier", sap.ui.model.FilterOperator.Contains, sValue);
      var aFilter = []
      if (sValue != undefined && sValue != '' && sValue != null) {
        aFilter.push(oFilter)
      }
      // aFilter.push(oFilter)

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
      this.dialog.close();
    },
    openOrderNoFragment: function () {
      // that.readDataCall();
      // BusyIndicator.show(0);

      var oStandardList;
      if (!this.dialog) {
        this.dialog = sap.ui.xmlfragment("com.ibs.rgpnrgpdispatch.view.fragment.OrderNo", this);
        this.getView().addDependent(this.dialog);
        this.oStandardList = sap.ui.getCore().byId("List_Standard_ItemOrderNo").clone();
      }
      this.dialog.open();
      var sFilter = "?$filter=gpno ne ''";

      that.getWorkOrderDetails(sFilter, 'zicds_BTP_9003_P01', 'gpnoModel')
    },
    onOrderValueHelpClose(){
      this.dialog.close();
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
      // if (oRecord) {
      //     sap.m.MessageToast.show("Plant Name: " + oRecord.PlantName);
      // } else {
      //     sap.m.MessageToast.show("Record not found");
      // }
      //  var plant= this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/plant_text", oRecord.PlantName);
      //  var plantdata=this.getView().getModel("PlantModel").getData()||[];
      //  var oRecord = plantdata.results.filter(item=>item.Plant===oHeaderDetails.plant)[0]||"";
      //   this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/plant_text", oRecord.PlantName);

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
      this.getView().getModel("BlankJsonModel").setProperty("/work_order_details/probable_date", oDate);
      // ----------------------------------------------------------------------------------------------
      this.dialog.close();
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