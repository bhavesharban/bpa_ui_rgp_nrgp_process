sap.ui.define(
  [
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "com/ibs/rgpnrgprework/model/models",
    "com/ibs/rgpnrgprework/controller/TaskUI.controller",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel"
  ],
  function (UIComponent, Device, models, AppController, MessageBox, JSONModel) {
    "use strict";

    return UIComponent.extend("com.ibs.rgpnrgprework.Component", {
      metadata: {
        manifest: "json",
      },

      /**
       * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
       * @public
       * @override
       */
      init: async function () {
        // call the base component's init function
        UIComponent.prototype.init.apply(this, arguments);

        this.getRouter().initialize();
        this.setModel(models.createPropertyModel(), "oPropertyModel");

        // set the device model
        this.setModel(models.createDeviceModel(), "device");
        await this.setTaskModels();

        const submitOutcomeId = "submit";
        this.getInboxAPI().addAction(
          {
            action: submitOutcomeId,
            label: "Submit",
            type: "Emphasized",
          },
          async function () {
            await this.completeTask(false, "submit");
          },
          this
        );

        // const saveOutcomeId = "save";
        // this.getInboxAPI().addAction(
        //   {
        //     action: saveOutcomeId,
        //     label: "Save",
        //     type: "Emphasized",
        //     icon: "sap-icon://add"
        //   },
        //   async function () {
        //     await this.completeTask(false, "save");

        //   },
        //   this
        // );
      },

      setTaskModels: async function () {
        debugger;
        // set the task model
        var startupParameters = this.getComponentData().startupParameters;
        this.setModel(startupParameters.taskModel, "task");

        // set the task context model
        var taskContextModel = new sap.ui.model.json.JSONModel();
        this.setModel(taskContextModel, "context");

        try {
          const response = await fetch(this._getTaskInstancesBaseURL() + "/context", {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          });
          const data = await response.json();
          taskContextModel.setData(data);
          console.log("Context data loaded:", data);

        } catch (error) {
          console.error("Error loading context data:", error); // Debug log
        }
      },

      _getTaskInstancesBaseURL: function () {
        return (
          this._getWorkflowRuntimeBaseURL() +
          "/task-instances/" +
          this.getTaskInstanceID()
        );
      },

      _getWorkflowRuntimeBaseURL: function () {
        const ui5CloudService = this.getManifestEntry("/sap.cloud/service").replaceAll(".", "");
        const ui5ApplicationName = this.getManifestEntry("/sap.app/id").replaceAll(".", "");
        return `/${ui5CloudService}.${ui5ApplicationName}/sap_process_automation_service/v1`;
      },

      getTaskInstanceID: function () {
        return this.getModel("task").getData().InstanceID;
      },

      getInboxAPI: function () {
        var startupParameters = this.getComponentData().startupParameters;
        return startupParameters.inboxAPI;
      },

      completeTask: async function (approvalStatus, outcomeId) {
        this.getModel("context").setProperty("/submit", approvalStatus);
        await this._patchTaskInstance(outcomeId);
      },

      _patchTaskInstance: async function (outcomeId) {
        const context = this.getModel("context").getData();
        var data = {
          status: "COMPLETED",
          context: { ...context, comment: context.comment || "" },
          decision: outcomeId,
        };

        try {
          const token = await this._fetchToken();
          const response = await fetch(this._getTaskInstancesBaseURL(), {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              "X-CSRF-Token": token,
            },
            body: JSON.stringify(data),
          });

          if (response.ok) {
            await this._refreshTaskList();
          }
        } catch (error) {
          console.error("Error patching task instance:", error);
        }
      },

      _fetchToken: async function () {
        try {
          const response = await fetch(this._getWorkflowRuntimeBaseURL() + "/xsrf-token", {
            method: "GET",
            headers: {
              "X-CSRF-Token": "Fetch",
            },
          });
          return response.headers.get("X-CSRF-Token");
        } catch (error) {
          console.error("Error fetching CSRF token:", error);
          return null;
        }
      },

      _refreshTaskList: async function () {
        await this.getInboxAPI().updateTask("NA", this.getTaskInstanceID());
      },

    });
  }
);
