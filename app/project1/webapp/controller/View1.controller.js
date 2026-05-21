sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/UIComponent",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, Fragment, MessageToast, MessageBox, UIComponent, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("capcasestudy.project1.controller.View1", {
        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.initialize();
        },

        // onRowPress: function (oEvent) {
        //     var oBindingContext = oEvent.getSource().getBindingContext();
        //     var sPath = oBindingContext.getPath(); // e.g. /Requests(guid'...')
        //     var sKey = encodeURIComponent(sPath.slice(1)); // remove leading "/"

        //     this.getOwnerComponent().getRouter().navTo("RouteView2", {
        //         key: sKey
        //     });
        // },

//         onRowPress: function (oEvent) {
//     var oContext = oEvent.getSource().getBindingContext();
//     var sPath = oContext.getPath(); // gives /Requests(guid'...')

//     // Extract just the key part inside the brackets
//     var sKey = sPath.replace("/Requests(", "").replace(")", "");

//     UIComponent.getRouterFor(this).navTo("RouteView2", {
//         key: encodeURIComponent(sKey)
//     });
// },
//         onCreate: function () {
//             var oView = this.getView();

//             if (!this._pCreateDialog) {
//                 this._pCreateDialog = Fragment.load({
//                     id: oView.getId(),
//                     name: "capcasestudy.project1.view.fragment.CreateDialog",
//                     controller: this
//                 }).then(function (oDialog) {
//                     oView.addDependent(oDialog);
//                     return oDialog;
//                 });
//             }

//             this._pCreateDialog.then(function (oDialog) {
//                 oDialog.open();
//             });
//         },

//         onSaveCreate: function () {
//     // 1. Get the Table and its OData V4 List Binding
//     var oTable = this.byId("requestTable");
//     var oBinding = oTable.getBinding("items");

//     // 2. Collect the values from your Fragment inputs
//     var sTitle = this.byId("inputTitle").getValue();
//     var sValue = this.byId("inputValue").getValue();
//     var sDesc = this.byId("inputDesc").getValue();

//     // 3. Validation
//     if (!sTitle) {
//         sap.m.MessageToast.show("Title is required!");
//         return;
//     }

//     // 4. Create the record in the backend via the Binding
//     // This sends a POST request to your CAP service immediately
//     var oNewContext = oBinding.create({
//         "title": sTitle,
//         "totalValue": sValue,
//         "description": sDesc,
//         "status": "Draft",
//         "riskScore": 0
//     });

//     // 5. Handle Success/Failure
//     oNewContext.created().then(function () {
//         sap.m.MessageToast.show("Successfully saved to backend!");
//         this.onCloseCreate(); // Close your fragment
//     }.bind(this), function (oError) {
//         sap.m.MessageBox.error("Error saving data: " + oError.message);
//     });
// },

//         onCloseCreate: function () {
//             this.byId("createDialog").close();
//             // Clear inputs for next time
//             this.byId("inputTitle").setValue("");
//             this.byId("inputValue").setValue("");
//             this.byId("inputDesc").setValue("");
//         },


//         onDelete: function () {
//             var oTable = this.byId("requestTable");
//             var oSelected = oTable.getSelectedItem();

//             if (!oSelected) {
//                 MessageToast.show("Please select a record to delete");
//                 return;
//             }

//             var oContext = oSelected.getBindingContext();
            
//             MessageBox.confirm("Confirm deletion?", {
//                 onClose: function (sAction) {
//                     if (sAction === MessageBox.Action.OK) {
//                         // OData V4 Delete
//                         oContext.delete().then(function () {
//                             MessageToast.show("Deleted");
//                         }, function (oError) {
//                             MessageBox.error(oError.message);
//                         });
//                     }
//                 }
//             });
//         },


 onInit: function () {
            UIComponent.getRouterFor(this);
        },
 
        // ── Row press → navigate to Object Page ──
        onRowPress: function (oEvent) {
            var oContext = oEvent.getSource().getBindingContext();
            var sPath = oContext.getPath();
            var sKey  = sPath.replace("/Requests(", "").replace(")", "");
 
            UIComponent.getRouterFor(this).navTo("RouteView2", {
                key: encodeURIComponent(sKey)
            });
        },
 
        // ── Open Create Dialog ──
        onCreate: function () {
            var oView = this.getView();
 
            if (!this._oCreateDialog) {
                Fragment.load({
                    id: oView.getId(),
                    name: "capcasestudy.project1.view.fragment.CreateDialog",
                    controller: this
                }).then(function (oDialog) {
                    this._oCreateDialog = oDialog;
                    oView.addDependent(oDialog);
                    oDialog.open();
                }.bind(this));
            } else {
                this._resetCreateForm();
                this._oCreateDialog.open();
            }
        },
 
        // ── Confirm Create → save to backend via OData V4 ──
        onCreateConfirm: function () {
            var oView       = this.getView();
            var sTitle      = Fragment.byId(oView.getId(), "inputTitle").getValue();
            var sDesc       = Fragment.byId(oView.getId(), "inputDescription").getValue();
            var sTotalVal   = Fragment.byId(oView.getId(), "inputTotalValue").getValue();
            var sRisk       = Fragment.byId(oView.getId(), "inputRiskScore").getValue();
            var oSelect     = Fragment.byId(oView.getId(), "selectSupplier");
            var sSupplierId = oSelect.getSelectedKey();
 
            // Basic validation
            if (!sTitle) {
                MessageToast.show("Please enter a Title.");
                return;
            }
            if (!sTotalVal) {
                MessageToast.show("Please enter a Total Value.");
                return;
            }
 
            // OData V4 — use listBinding.create()
            var oModel       = oView.getModel();
            var oListBinding = oModel.bindList("/Requests");
 
            var oNewEntry = {
                title      : sTitle,
                description: sDesc,
                totalValue : parseFloat(sTotalVal),
                riskScore  : sRisk ? parseInt(sRisk) : 0,
                status     : "Draft",
                supplier_ID: sSupplierId || null
            };
 
            var oContext = oListBinding.create(oNewEntry);
 
            oContext.created().then(function () {
                MessageToast.show("Request created successfully.");
                this._oCreateDialog.close();
                this._resetCreateForm();
                // Refresh the table binding so the new row appears
                this.byId("requestTable").getBinding("items").refresh();
            }.bind(this)).catch(function (oError) {
                MessageBox.error("Failed to create request: " + oError.message);
            });
        },
 
        // ── Cancel Create ──
        onCreateCancel: function () {
            this._oCreateDialog.close();
            this._resetCreateForm();
        },
 
        // ── Reset all form fields ──
        _resetCreateForm: function () {
            var sId = this.getView().getId();
            Fragment.byId(sId, "inputTitle").setValue("");
            Fragment.byId(sId, "inputDescription").setValue("");
            Fragment.byId(sId, "inputTotalValue").setValue("");
            Fragment.byId(sId, "inputRiskScore").setValue("");
            Fragment.byId(sId, "selectSupplier").setSelectedKey("");
        },
 
        // ── Delete ──
        onDelete: function () {
            var oTable         = this.byId("requestTable");
            var aSelectedItems = oTable.getSelectedItems();
 
            if (!aSelectedItems.length) {
                MessageToast.show("Please select a row to delete.");
                return;
            }
 
            MessageBox.confirm("Delete selected request(s)?", {
                onClose: function (sAction) {
                    if (sAction !== MessageBox.Action.OK) { return; }
 
                    var aContexts = aSelectedItems.map(function (oItem) {
                        return oItem.getBindingContext();
                    });
 
                    // OData V4 — call delete on each context
                    Promise.all(
                        aContexts.map(function (oCtx) {
                            return oCtx.delete();
                        })
                    ).then(function () {
                        MessageToast.show("Deleted successfully.");
                    }).catch(function (oError) {
                        MessageBox.error("Delete failed: " + oError.message);
                    });
                }.bind(this)
            });
        },
 
        // ── Search ──
        onSearch: function (oEvent) {
            var sQuery   = oEvent.getParameter("query");
            var oBinding = this.byId("requestTable").getBinding("items");
 
            if (!sQuery) {
                oBinding.filter([]);
                return;
            }
 
            var oFilter = new Filter({
                filters: [
                    new Filter("title",  FilterOperator.Contains, sQuery),
                    new Filter("status", FilterOperator.Contains, sQuery)
                ],
                and: false
            });
 
            oBinding.filter([oFilter]);
        }
        
    });
});