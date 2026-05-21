using { sap.procurement as my } from '../db/schema';

service RequestService 
@(
    path : '/casestudyService',
) {
    // Exposing the Requests entity to the UI with the bound action
    entity Requests as projection on my.Requests actions {
        action submitRegistration() returns String;
    };
    
    // Exposing the Items as a sub-entity
    entity Items as projection on my.Items;

    entity Suppliers as projection on my.Suppliers;

   action updateWorkflowStatus(
        casestudyGuid : UUID,
        decision      : String,
        approved      : Boolean,
        comment       : String
    ) returns String;

}