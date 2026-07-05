export interface ChargeResponse {
  charge: Charge;
  correlationID: string;
  brCode: string;
}

export interface Charge {
  value: number;
  identifier: string;
  correlationID: string;
  transactionID: string;
  status: string;
  additionalInfo: AdditionalInfo[];
  fee: number;
  discount: number;
  valueWithDiscount: number;
  expiresDate: string;
  type: string;
  paymentLinkID: string;
  createdAt: string;
  updatedAt: string;
  brCode: string;
  expiresIn: number;
  pixKey: string;
  paymentLinkUrl: string;
  qrCodeImage: string;
  globalID: string;
  paymentMethods: PaymentMethods;
}

export interface AdditionalInfo {
  key: string;
  value: string;
}

export interface PaymentMethods {
  pix: Pix;
}

export interface Pix {
  method: string;
  txId: string;
  value: number;
  status: string;
  fee: number;
  brCode: string;
  transactionID: string;
  identifier: string;
  qrCodeImage: string;
}
