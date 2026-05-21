sap.ui.define([
    "sap/ui/core/mvc/Controller"
], function (Controller) {
    "use strict";

    return Controller.extend("mycapcasestudy.casestudy1.controller.View1", {

        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteView1").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function (oEvent) {
            var sKey = decodeURIComponent(oEvent.getParameter("arguments").key);
            var sPath = "/" + sKey;

            this.getView().bindElement({
                path: sPath,
                parameters: {
                    $select: "ID,title,totalValue,status"
                },
                events: {
                    dataReceived: function (oData) {
                        if (!oData.getParameter("data")) {
                            console.error("No data found for: " + sPath);
                        }
                    }
                }
            });
        },

        onNavBack: function () {
            this.getOwnerComponent().getRouter().navTo("RouteApp");
        }

    });
});