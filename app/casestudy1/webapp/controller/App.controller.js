sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, Fragment, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("mycapcasestudy.casestudy1.controller.App", {
        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.initialize();
        },

        onRowPress: function (oEvent) {
            var oBindingContext = oEvent.getSource().getBindingContext();
            var sPath = oBindingContext.getPath(); // e.g. /Requests(guid'...')
            var sKey = encodeURIComponent(sPath.slice(1)); // remove leading "/"

            this.getOwnerComponent().getRouter().navTo("RouteView1", {
                key: sKey
            });
        },
    });
});