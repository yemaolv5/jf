export interface Bill {
  id: string;
  year: number;
  month: number;
  amount: number;
  type: 'unpaid' | 'prepay';
  isDiscounted?: boolean;
  discountText?: string;
}

export interface HouseInfo {
  id: string;
  address: string;
  area: number;
  owner: string;
  phone: string;
}

export interface Coupon {
  id: string;
  name: string;
  amount: number;
  threshold: number;
  type: 'fixed' | 'discount';
}
