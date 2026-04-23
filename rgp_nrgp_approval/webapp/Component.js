sap.ui.define(
        [
            "sap/ui/core/UIComponent",
            "sap/ui/Device",
            "com/ibs/rgpnrgpapproval/model/models",
            "com/ibs/rgpnrgpapproval/controller/MyTaskUI.controller",
            "sap/ui/model/json/JSONModel",
            "sap/m/Dialog",
            "sap/m/TextArea",
            "sap/m/Button",
            "sap/m/Label",
            "sap/m/VBox",
            "sap/m/HBox"
          ],
          function (UIComponent, Device, models,AppController, JSONModel,Dialog,TextArea,Button,Label,VBox, HBox) {
            "use strict";
        
            return UIComponent.extend(
              "com.ibs.rgpnrgpapproval.Component",
              {
                metadata: {
                  manifest: "json",
                },
    
            /**
             * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
             * @public
             * @override
             */
            init:async function () {
              // call the base component's init function
              UIComponent.prototype.init.apply(this, arguments);
    
              // enable routing
              this.getRouter().initialize();
    
              // set the device model
              this.setModel(models.createDeviceModel(), "device");
    
              await this.setTaskModels();
    
              const approveOutcomeId = "approve";
              this.getInboxAPI().addAction(
                {
                  action: approveOutcomeId,
                  label: "Approve",
                  type: "accept", 
                },
                function () {
                  this.completeTask(true,approveOutcomeId);
                },
                this
              );
              const rejectOutcomeId = "reject";
              this.getInboxAPI().addAction(
                {
                  action: rejectOutcomeId,
                  label: "Reject",
                  type: "reject", 
                },
                function () {
                  this.completeTask(false,rejectOutcomeId);
                },
                this
              );
              const reworkOutcomeId = "rework";
              this.getInboxAPI().addAction(
                {
                  action: reworkOutcomeId,
                  label: "Rework",
                  type: "rework", 
                },
                function () {
                  this.openReworkDialog();
                },
                this
              );
            },
            openReworkDialog: function (status) {
              var that = this;
              var contextModel = this.getModel("context")
        
              var oTextArea = new TextArea("IdReworkTACust", { 
                width: "80%", 
                rows: 4, 
                placeholder: "Enter your comments..."
            });
    
            var oVBox = new VBox({
              justifyContent: "Center",
              items: [
                // new Label({ text: "Please provide your comments:" }),
                oTextArea
              ]
            });
        
              if (!this.oReworkDialog) {
                this.oReworkDialog = new Dialog({
                  title: "Rework Comments",
                  contentWidth : "500px",
                  contentHeight : "150px",
                  justifyContent: "Center",
                  content: new sap.ui.layout.form.SimpleForm({
                    layout: "ResponsiveGridLayout",
                    editable: true,
                    content: [
                      new sap.m.Label({ text: "Rework Comment", design: "Bold" }), // Label for TextArea
                      oVBox // Embedding VBox inside SimpleForm
                    ]
                  })
                  ,
                  beginButton: new Button({
                    text: "Submit",
                    type: "Emphasized",
                    press: function () {
                      var sComment = oTextArea.getValue();
                      if (!sComment) {
                        sap.m.MessageToast.show("Please enter a comment before submitting.");
                        return;
                      }
                      contextModel.setProperty("/work_order_details/approver_comment", sComment);
                      contextModel.setProperty("/requiresRework", true);
                      that.completeTask(true, "rework");
                      // that.completeTask("rework", status, sComment);
                      that.oReworkDialog.close();
                      that.oReworkDialog.destroy();
                      that.oReworkDialog = undefined;
                    }
                  }),
                  endButton: new Button({
                    text: "Cancel",
                    press: function () {
                      that.oReworkDialog.close();
                      that.oReworkDialog.destroy();
                      that.oReworkDialog = undefined;
                    }
                  })
                });
        
                this.getRootControl().addDependent(this.oReworkDialog);
              }
        
              this.oReworkDialog.open();
            },
    
            setTaskModels: async function () {
              var that = this;
              const startupParameters = this.getComponentData().startupParameters;
              this.setModel(startupParameters.taskModel, "task");
    
              const taskContextModel = new sap.ui.model.json.JSONModel();
              this.setModel(taskContextModel, "context");
        
              try {
                const response = await fetch(`${this._getTaskInstancesBaseURL()}/context`, {
                  method: "GET",
                  headers: { "Content-Type": "application/json" },
                });
                const data = await response.json();
                taskContextModel.setData(data);
                
                console.log("Context data loaded:", data);
              } catch (error) {
                console.error("Error loading context data:", error);
              }
            },
    
            _getWorkflowRuntimeBaseURL: function () {
              var appId = this.getManifestEntry("/sap.app/id");
              var appPath = appId.replaceAll(".", "/");
              var appModulePath = jQuery.sap.getModulePath(appPath);
    
              return appModulePath + "/sap_process_automation_service/v1";
            },
            _getTaskInstancesBaseURL: function () {
              return (
                  this._getWorkflowRuntimeBaseURL() +
                  "/task-instances/" +
                  this.getTaskInstanceID()
              );
              },
    
            getTaskInstanceID: function () {
              return this.getModel("task").getData().InstanceID;
            },
    
            getInboxAPI: function () {
              var startupParameters = this.getComponentData().startupParameters;
              return startupParameters.inboxAPI;
            },
    
            completeTask: async function (approvalStatus,outcomeId) {
              var oModel = this.getModel("context");
              
              // oModel.setProperty("/comment", sComment);
              // oModel.setProperty("/approved", approvalStatus);
              await this._patchTaskInstance(outcomeId);
              this._refreshTaskList();
            },
    
            _patchTaskInstance: async function (outcomeId) {
              const context = this.getModel("context").getData();
              const data = {
                status: "COMPLETED",
                context: { ...context, comment: context.comment || '' },
                decision: outcomeId,
              };
        
              try {
                await fetch(this._getTaskInstancesBaseURL(), {
                  method: "PATCH",
                  headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-Token": await this._fetchToken(),
                  },
                  body: JSON.stringify(data),
                });
                await this._refreshTaskList();
              } catch (error) {
                console.error("Error updating task instance:", error);
              }
            },
    
            _fetchToken: function () {
              var fetchedToken;
    
              jQuery.ajax({
                url: this._getWorkflowRuntimeBaseURL() + "/xsrf-token",
                method: "GET",
                async: false,
                headers: {
                  "X-CSRF-Token": "Fetch",
                },
                success(result, xhr, data) {
                  fetchedToken = data.getResponseHeader("X-CSRF-Token");
                },
              });
              return fetchedToken;
            },
    
            _refreshTaskList: function () {
              this.getInboxAPI().updateTask("NA", this.getTaskInstanceID());
            },
          }
        );
      }
    );    