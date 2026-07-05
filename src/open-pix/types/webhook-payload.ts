export interface WebhookPayload {
  event: string;
  evento: string;
  charge: Charge;
  pix: Pix;
  company: Company;
  account: Account;
}

export interface Charge {
  customer: Customer;
  value: number;
  comment: string;
  identifier: string;
  paymentLinkID: string;
  transactionID: string;
  status: string;
  additionalInfo: any[];
  discount: number;
  valueWithDiscount: number;
  expiresDate: string;
  type: string;
  correlationID: string;
  createdAt: string;
  updatedAt: string;
  paidAt: string;
  payer: Payer;
  brCode: string;
  expiresIn: number;
  pixKey: string;
  paymentLinkUrl: string;
  qrCodeImage: string;
  globalID: string;
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
  taxID: TaxId;
  correlationID: string;
  address: Address;
}

export interface TaxId {
  taxID: string;
  type: string;
}

export interface Address {
  zipcode: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  complement: string;
}

export interface Payer {
  name: string;
  taxID: TaxId2;
  correlationID: string;
  address: Address2;
}

export interface TaxId2 {
  taxID: string;
  type: string;
}

export interface Address2 {
  zipcode: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  complement: string;
}

export interface Pix {
  customer: Customer2;
  payer: Payer2;
  charge: Charge2;
  value: number;
  time: string;
  endToEndId: string;
  transactionID: string;
  infoPagador: string;
  type: string;
  createdAt: string;
  globalID: string;
}

export interface Customer2 {
  name: string;
  email: string;
  phone: string;
  taxID: TaxId3;
  correlationID: string;
  address: Address3;
}

export interface TaxId3 {
  taxID: string;
  type: string;
}

export interface Address3 {
  zipcode: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  complement: string;
  country: string;
  location: Location;
  _id: string;
}

export interface Location {
  coordinates: any[];
}

export interface Payer2 {
  name: string;
  taxID: TaxId4;
  correlationID: string;
  address: Address4;
}

export interface TaxId4 {
  taxID: string;
  type: string;
}

export interface Address4 {
  zipcode: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  complement: string;
  country: string;
  location: Location2;
  _id: string;
}

export interface Location2 {
  coordinates: any[];
}

export interface Charge2 {
  customer: Customer3;
  value: number;
  comment: string;
  identifier: string;
  paymentLinkID: string;
  transactionID: string;
  status: string;
  additionalInfo: any[];
  discount: number;
  valueWithDiscount: number;
  expiresDate: string;
  type: string;
  correlationID: string;
  createdAt: string;
  updatedAt: string;
  paidAt: string;
  payer: Payer3;
  brCode: string;
  expiresIn: number;
  pixKey: string;
  paymentLinkUrl: string;
  qrCodeImage: string;
  globalID: string;
}

export interface Customer3 {
  name: string;
  email: string;
  phone: string;
  address: Address5;
  taxID: TaxId5;
  correlationID: string;
}

export interface Address5 {
  zipcode: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  complement: string;
}

export interface TaxId5 {
  taxID: string;
  type: string;
}

export interface Payer3 {
  name: string;
  taxID: TaxId6;
  correlationID: string;
  address: Address6;
}

export interface TaxId6 {
  taxID: string;
  type: string;
}

export interface Address6 {
  zipcode: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  complement: string;
}

export interface Company {
  id: string;
  name: string;
  taxID: string;
}

export interface Account {}
