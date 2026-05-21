const cds = require('@sap/cds');
const connect = require('@sap-cloud-sdk/connectivity'); // <-- ADD THIS LINE
module.exports = cds.service.impl(async function () {
    const { Requests, Items } = this.entities;


    /**
     * Action Handler for 'submitRegistration' bound to the Requests entity
     */
    // this.on('submitRegistration', 'Requests', async (req) => {
    //     // 1. Extract context parameter keys from the UI5 runtime context request
    //     const reqParams = req.params[0];
    //     if (!reqParams) {
    //         return req.reject(400, 'Request profile execution context is missing.');
    //     }
        
    //     const requestId = reqParams.ID;

    //     // 2. Fetch the target procurement request with its bound supplier composition data
    //     // FIX: Replaced the broken arrow function block with clean, native CAP string array projection fields
    //     const oRequest = await SELECT.one.from(Requests)
    //         .columns([
    //             'ID', 
    //             'status', 
    //             'totalValue', 
    //             'riskScore', 
    //             'title', 
    //             'supplier_ID' // Ensures the association link is present
    //         ])
    //         .where({ ID: requestId });

    //     if (!oRequest) {
    //         return req.reject(404, `Procurement request ${requestId} was not found.`);
    //     }

    //     // Fetch supplier details explicitly if they aren't auto-expanded
    //     if (oRequest.supplier_ID) {
    //         const { Suppliers } = this.entities;
    //         oRequest.supplier = await SELECT.one.from(Suppliers).where({ ID: oRequest.supplier_ID });
    //     }

    //     // 3. Pre-flight Business Check: Prevent resubmissions of already pending/completed records
    //     if (oRequest.status === 'Approved' || oRequest.status === 'Pending') {
    //         return req.reject(400, `Submission blocked: Request status is already ${oRequest.status}.`);
    //     }

        
    //     try {
    //         const workflow = await cds.connect.to('sap_process_automation_service');
    //         const definitionID = "eu10.pihdev.registrationforsupplier.processSupplier";
            
    //         const context = {
    //             "subject": `Approve Request: ${oRequest.title || 'Procurement Processing Run'}`,
    //             "requestGuid": requestId,
    //             "initiator": req.user.id || 'system.agent',
    //             "totalValue": oRequest.totalValue,
    //             "riskScore": oRequest.riskScore,
    //             "supplierName": oRequest.supplier?.name || 'Unknown Supplier',
    //             "supplierEmail": oRequest.supplier?.contactEmail || ''
    //         };

    //         // Post payload parameters directly to the BTP Workflow instance trigger point
    //         await workflow.post('/v1/workflow-instances', {
    //             definitionId: definitionID,
    //             context: context
    //         });

    //         // 6. Persist status changes to the database
    //         await UPDATE(Requests)
    //             .set({ status: 'Pending' })
    //             .where({ ID: requestId });

    //         return `Success! Workflow triggered for request ID ${requestId}. Status updated to Pending.`;

    //     } catch (wfError) {
    //         console.error('Workflow Connection Failure Layer:', wfError);
    //         return req.reject(502, `Failed to dispatch task engine instantiation: ${wfError.message}`);
    //     }
    // });

/**
     * Action Handler for 'submitRegistration' bound to the Requests entity
     */
    this.on('submitRegistration', 'Requests', async (req) => {
        // 1. Extract context parameter keys from the UI5 runtime context request
        const reqParams = req.params[0];
        if (!reqParams) {
            return req.reject(400, 'Request profile execution context is missing.');
        }
        
        const requestId = reqParams.ID;

        // 2. Fetch the target procurement request with its bound supplier composition data
        const oRequest = await SELECT.one.from(Requests)
            .columns([
                'ID', 
                'status', 
                'totalValue', 
                'riskScore', 
                'title', 
                'supplier_ID' 
            ])
            .where({ ID: requestId });

        if (!oRequest) {
            return req.reject(404, `Procurement request ${requestId} was not found.`);
        }
        // 3. Pre-flight Business Check: Prevent resubmissions of already pending/completed records
        if (oRequest.status === 'Approved' || oRequest.status === 'Pending') {
            return req.reject(400, `Submission blocked: Request status is already ${oRequest.status}.`);
        }

        try {
            // 4. Connect to your enterprise workflow framework instance definition mapping
            const workflow = await cds.connect.to('sap_process_automation_service');
            const definitionID = "ap21.a0092888trial.workflowcasestudy.workflowProcess";
            
            // 5. Fetch the live destination properties from BTP using the Cloud SDK
            // Passing the exact destination profile mapped in your package.json setup
            const dest = await connect.getDestinationFromDestinationService({ 
                destinationName: "workflow_casestudy" 
            });

            // Extract values safely from your destination config setup properties
            const apiKey = dest.originalProperties?.destinationConfiguration?.apiKey;
            const environmentId = dest.originalProperties?.destinationConfiguration?.environmentId || 'trial';

            if (!apiKey) {
                return req.reject(500, "Configuration Error: API Key missing from BTP destination 'workflow_casestudy'.");
            }

            const context = {
                "approversList": [
                    {
                        "Id": "prasathgokul872@gmail.com",
                        "Level": 1,
                        "fullName": "Prasath Gokul"
                    }
                ],                
                "subject": `Approve Request: ${oRequest.title || 'Procurement Processing Run'}`,
                "casestudyId": requestId,
                "bu": "OUTPUT",
                "initiator": req.user.id || 'system.agent',
                "companyName": oRequest.totalValue,
                "casestudyGuid": requestId,
            };

            // 6. Post directly through the advanced public endpoint path mapping layer
            await workflow.send({
                method: 'POST',
                path: `/public/workflow/rest/v1/workflow-instances?environmentId=${environmentId}`,
                data: {
                    definitionId: definitionID,
                    context: context
                },
                headers: {
                    "api-key": apiKey
                }
            });

            // 7. Persist status changes to the database
            await UPDATE(Requests)
                .set({ status: 'Pending' })
                .where({ ID: requestId });

            return `Success! Workflow triggered for request ID ${requestId}. Status updated to Pending.`;

        } catch (wfError) {
            console.error('Workflow Connection Failure Layer:', wfError);
            return req.reject(502, `Failed to dispatch task engine instantiation: ${wfError.message || wfError}`);
        }
        
    });    


this.on('updateWorkflowStatus', async (req) => {
        // These variables match your action parameters in the srv .cds file perfectly!
        const { casestudyGuid, decision, approved, comment } = req.data;

        if (!casestudyGuid) {
            req.reject(400, 'casestudyGuid is required.');
            return;
        }

        const isApprove = decision?.toLowerCase() === 'approve' || approved === true;
        const targetStatus = isApprove ? 'Approved' : 'Rejected'; // Matches your Enum state!

        try {
            const existingRequest = await SELECT.one.from(Requests).where({ ID: casestudyGuid });
            if (!existingRequest) {
                req.reject(404, `Request '${casestudyGuid}' not found.`);
                return;
            }

            // Update status in database
            await UPDATE(Requests)
                .set({ status: targetStatus })
                .where({ ID: casestudyGuid });

            return `Request ${casestudyGuid} updated to ${targetStatus} successfully.`;

        } catch (error) {
            console.error('[updateWorkflowStatus] error:', error);
            req.reject(500, `Failed to update workflow status: ${error.message}`);
        }
    });

});
