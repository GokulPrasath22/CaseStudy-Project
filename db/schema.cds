using { cuid, managed } from '@sap/cds/common';

namespace sap.procurement;

type Status : String enum {
    Draft = 'Draft';
    Pending = 'Pending';
    Approved = 'Approved';
    Rejected = 'Rejected';
}

entity Requests : cuid, managed {
    title       : String;
    description : String;
    totalValue  : Decimal(15,2);
    status      : Status default 'Draft';
    riskScore   : Integer;
    items       : Composition of many Items on items.parent = $self;
    supplier    : Association to Suppliers;
}

entity Items : cuid {
    parent      : Association to Requests;
    itemName    : String;
    quantity    : Integer;
    price       : Decimal(15,2);
}

entity Suppliers : cuid, managed {
    name        : String;
    contactEmail: String;
}