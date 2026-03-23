export interface Service {
  id: string;
  name: string;
  price: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  instagram: string;
  dob: string;
  last_visit: string;
}

export interface Transaction {
  id: string;
  customer_id: string;
  customer_name?: string;
  date: string;
  total_services: number;
  tip: number;
  gift_card?: number;
  voucher?: number;
  total: number;
  payment_method: string;
  services_json: string;
}

export type PaymentMethod = 'CASH' | 'VENMO' | 'ZELLE' | 'PAYPAL';

export interface MonthlyReport {
  month: string;
  total_services: number;
  total_tips: number;
  total_gift_cards: number;
  total_vouchers: number;
  grand_total: number;
  count: number;
}
