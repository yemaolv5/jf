import { Bill, HouseInfo, Coupon } from './types';

export const HOUSES: HouseInfo[] = [
  {
    id: '1',
    address: '阳光花园 12号楼 2单元 1503室',
    area: 124.5,
    owner: '张三',
    phone: '138****8888',
  },
  {
    id: '2',
    address: '月亮湾 5号楼 1单元 802室',
    area: 98.0,
    owner: '张三',
    phone: '138****8888',
  },
];

export const COUPONS: Coupon[] = [
  { id: 'c1', name: '满减券', amount: 100, threshold: 1000, type: 'fixed' },
  { id: 'c2', name: '新人券', amount: 10, threshold: 0, type: 'fixed' },
];

export const PROPERTY_FEE_RATE = 2.5; // 2.5 RMB per sqm

export function generateBills(currentYear: number, currentMonth: number, area: number): Bill[] {
  const bills: Bill[] = [];
  
  // Unpaid bills (Jan to current month)
  for (let m = 1; m <= currentMonth; m++) {
    bills.push({
      id: `unpaid-${currentYear}-${m}`,
      year: currentYear,
      month: m,
      amount: parseFloat((area * PROPERTY_FEE_RATE).toFixed(2)),
      type: 'unpaid',
    });
  }

  // Prepay bills (Next 12 months)
  for (let i = 1; i <= 12; i++) {
    let m = currentMonth + i;
    let y = currentYear;
    if (m > 12) {
      m -= 12;
      y += 1;
    }
    
    const is12th = i === 12;
    bills.push({
      id: `prepay-${y}-${m}`,
      year: y,
      month: m,
      amount: parseFloat((area * PROPERTY_FEE_RATE).toFixed(2)),
      type: 'prepay',
      isDiscounted: is12th,
      discountText: is12th ? '选满12个月享9.5折或延1个月' : undefined,
    });
  }

  return bills;
}
