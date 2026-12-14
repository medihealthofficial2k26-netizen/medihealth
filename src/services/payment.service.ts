import { httpClient } from "@/lib/http-client";

export interface UpiInitiateRequest {
  orderId?: string;
  appointmentId?: string;
  packageBookingId?: string;
  vpa?: string;
  amount?: number;
}

export interface CardChargeRequest {
  orderId?: string;
  appointmentId?: string;
  packageBookingId?: string;
  cardNumber: string;
  expMonth: string;
  expYear: string;
  cvv: string;
  cardHolder?: string;
  amount?: number;
}

export interface PaymentGateway {
  id: string;
  name: string;
  isActive: boolean;
}

export const paymentService = {
  async getGateways(): Promise<PaymentGateway[]> {
    const { data } = await httpClient.get<PaymentGateway[]>('/payments/gateways');
    return data;
  },

  async initiateUpi(payload: UpiInitiateRequest) {
    const { data } = await httpClient.post('/payments/upi/initiate', payload);
    return data;
  },

  async verifyUpi(transactionId: string, orderId?: string) {
    const { data } = await httpClient.post('/payments/upi/verify', { transactionId, orderId });
    return data;
  },

  async chargeCard(payload: CardChargeRequest) {
    const { data } = await httpClient.post('/payments/card/charge', payload);
    return data;
  },

  async confirmCod(orderId: string) {
    const { data } = await httpClient.post('/payments/cod/confirm', { orderId });
    return data;
  },

  async getWalletBalance() {
    const { data } = await httpClient.get('/payments/wallet');
    return data;
  },
};
