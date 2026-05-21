sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History", 
    "sap/m/MessageToast",
    "sap/ui/core/UIComponent",
    "sap/m/MessageBox"
], function (Controller, History, MessageToast, UIComponent, MessageBox) {
    "use strict";

    return Controller.extend("capcasestudy.project1.controller.Objectview", {
        
        onInit: function () {
            var oRouter = UIComponent.getRouterFor(this);
            oRouter.getRoute("RouteView2").attachPatternMatched(this._onRouteMatched, this);
        },
 
       _onRouteMatched: function (oEvent) {
    var sKey = decodeURIComponent(oEvent.getParameter("arguments").key);

    this.getView().bindElement({
        path: "/Requests(" + sKey + ")",
        parameters: {
            $expand: "items,supplier"
        },
        events: {
            dataReceived: function (oEvent) {
                var oData = oEvent.getParameter("data");

                if (!oData) {
                    MessageBox.error("Request not found.");
                    return;
                }

                // Just log the status — SAP Build already updated it via webhook
                console.log("Current Status:", oData.status);
            }.bind(this)
        }
    });
},
        onNavBack: function () {
            UIComponent.getRouterFor(this).navTo("RouteView1");
        }, 


        /**
         * Triggered when clicking "Submit for Approval" button
         */
        onTriggerWorkflow: function () {
            var oView = this.getView();
            var oBindingContext = oView.getBindingContext();
            
            if (!oBindingContext) {
                MessageBox.error("No request context found.");
                return;
            }

            oView.setBusy(true);

            var oActionContext = oView.getModel().bindContext(
                "RequestService.submitRegistration(...)", 
                oBindingContext
            );

            oActionContext.execute().then(function () {
                oView.setBusy(false);
                MessageBox.success("Request successfully routed to SAP Process Automation workflows!");
                oBindingContext.refresh();
            }).catch(function (oError) {
                oView.setBusy(false);
                var sMessage = oError && oError.message ? oError.message : "An error occurred starting the workflow engine.";
                MessageBox.error(sMessage);
            });
        },


        onResetToDraft: function () {
            var oView = this.getView();
            var oBindingContext = oView.getBindingContext();

            if (!oBindingContext) return;

            oView.setBusy(true);
            oBindingContext.setProperty("status", "Draft");
            oView.setBusy(false);
            MessageToast.show("Status reset to Draft. You can now test the submit button again!");
        },

    });
});