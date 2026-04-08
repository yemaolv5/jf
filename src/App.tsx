/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  Home, 
  User, 
  Phone, 
  Maximize2, 
  Calendar, 
  FileText, 
  History, 
  CheckCircle2, 
  AlertCircle,
  Tag,
  ChevronDown,
  Info
} from 'lucide-react';
import { cn } from './lib/utils';
import { HOUSES, COUPONS, generateBills } from './constants';
import { Bill, HouseInfo, Coupon } from './types';

export default function App() {
  const [selectedHouse, setSelectedHouse] = useState<HouseInfo>(HOUSES[0]);
  const [showHousePicker, setShowHousePicker] = useState(false);
  const [selectedBillIds, setSelectedBillIds] = useState<Set<string>>(new Set());
  const [claimedCoupons, setClaimedCoupons] = useState<Set<string>>(new Set());
  const [activeCouponId, setActiveCouponId] = useState<string | null>(null);

  // Current date info
  const now = new Date('2026-04-08');
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // Generate bills based on selected house
  const allBills = useMemo(() => {
    return generateBills(currentYear, currentMonth, selectedHouse.area);
  }, [selectedHouse, currentYear, currentMonth]);

  const unpaidBills = allBills.filter(b => b.type === 'unpaid');
  const prepayBills = allBills.filter(b => b.type === 'prepay');

  // Summary data
  const totalUnpaidAmount = unpaidBills.reduce((sum, b) => sum + b.amount, 0);
  const lastPaidDate = "2025-12-31"; // Mocked

  // Selection Logic
  const toggleBill = (billId: string) => {
    const newSelected = new Set(selectedBillIds);
    if (newSelected.has(billId)) {
      // If unselecting, we should probably unselect all subsequent ones too to maintain sequence
      // But for now just toggle
      newSelected.delete(billId);
    } else {
      newSelected.add(billId);
    }
    setSelectedBillIds(newSelected);
  };

  const selectAllUnpaid = () => {
    const newSelected = new Set(selectedBillIds);
    unpaidBills.forEach(b => newSelected.add(b.id));
    setSelectedBillIds(newSelected);
  };

  // Validation: Check for gaps
  const validateSelection = () => {
    if (selectedBillIds.size === 0) return { valid: false, message: "请选择缴费月份" };

    const selectedList = allBills.filter(b => selectedBillIds.has(b.id));
    
    // Must start from the first unpaid bill if any unpaid bills exist
    if (unpaidBills.length > 0 && !selectedBillIds.has(unpaidBills[0].id)) {
      return { valid: false, message: "请按时间顺序选择，先缴纳最早的欠费" };
    }

    // Must be contiguous
    for (let i = 0; i < allBills.length; i++) {
      if (selectedBillIds.has(allBills[i].id)) {
        // Find the last selected index
        let lastIdx = i;
        for (let j = i; j < allBills.length; j++) {
          if (selectedBillIds.has(allBills[j].id)) {
            lastIdx = j;
          } else {
            break;
          }
        }
        
        // Check if there are any selected bills after a gap
        for (let k = lastIdx + 1; k < allBills.length; k++) {
          if (selectedBillIds.has(allBills[k].id)) {
            return { valid: false, message: "月份选择不连续，请按顺序选择" };
          }
        }
        break;
      }
    }

    return { valid: true };
  };

  const validation = validateSelection();

  // Calculation
  const selectedBillsCount = selectedBillIds.size;
  const rawTotal = allBills
    .filter(b => selectedBillIds.has(b.id))
    .reduce((sum, b) => sum + b.amount, 0);

  // 12 months discount: 9.5% off
  const is12MonthDiscount = selectedBillsCount >= 12;
  const discountMultiplier = is12MonthDiscount ? 0.95 : 1;
  const discountAmount = is12MonthDiscount ? rawTotal * 0.05 : 0;

  // Coupon discount
  const activeCoupon = COUPONS.find(c => c.id === activeCouponId);
  const couponDiscount = activeCoupon && rawTotal >= activeCoupon.threshold ? activeCoupon.amount : 0;

  const finalTotal = Math.max(0, (rawTotal - discountAmount - couponDiscount)).toFixed(2);

  const handlePay = () => {
    if (!validation.valid) {
      alert(validation.message);
      return;
    }
    alert(`支付成功！金额：¥${finalTotal}`);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-32 font-sans text-[#1A1A1A]">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white px-4 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer active:opacity-70 transition-opacity"
            onClick={() => setShowHousePicker(true)}
          >
            <div className="bg-blue-50 p-2 rounded-lg">
              <Home className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight truncate max-w-[200px]">
                {selectedHouse.address}
              </h1>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                切换房屋 <ChevronDown className="w-3 h-3" />
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="flex flex-col items-center gap-1">
              <div className="bg-gray-50 p-2 rounded-full">
                <FileText className="w-5 h-5 text-gray-600" />
              </div>
              <span className="text-[10px] text-gray-500">收费标准</span>
            </button>
            <button className="flex flex-col items-center gap-1">
              <div className="bg-gray-50 p-2 rounded-full">
                <History className="w-5 h-5 text-gray-600" />
              </div>
              <span className="text-[10px] text-gray-500">缴费记录</span>
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 mt-4 space-y-4">
        {/* House Info Card */}
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-gray-400">
                <Maximize2 className="w-3 h-3" />
                <span className="text-[11px] uppercase tracking-wider font-medium">面积</span>
              </div>
              <p className="text-sm font-semibold">{selectedHouse.area} m²</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-gray-400">
                <User className="w-3 h-3" />
                <span className="text-[11px] uppercase tracking-wider font-medium">房主</span>
              </div>
              <p className="text-sm font-semibold">{selectedHouse.owner}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-gray-400">
                <Phone className="w-3 h-3" />
                <span className="text-[11px] uppercase tracking-wider font-medium">电话</span>
              </div>
              <p className="text-sm font-semibold">{selectedHouse.phone}</p>
            </div>
          </div>
        </section>

        {/* Summary Stats */}
        <section className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-center">
            <p className="text-[10px] text-gray-500 mb-1">未交费用</p>
            <p className="text-sm font-bold text-red-500">¥{totalUnpaidAmount.toFixed(2)}</p>
          </div>
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-center">
            <p className="text-[10px] text-gray-500 mb-1">未交月数</p>
            <p className="text-sm font-bold">{unpaidBills.length}</p>
          </div>
          <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-center">
            <p className="text-[10px] text-gray-500 mb-1">已缴至</p>
            <p className="text-sm font-bold text-blue-600">{lastPaidDate}</p>
          </div>
        </section>

        {/* Coupons Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Tag className="w-4 h-4 text-orange-500" />
              缴费优惠
            </h2>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {COUPONS.map(coupon => (
              <div 
                key={coupon.id}
                className={cn(
                  "flex-shrink-0 w-48 rounded-xl p-3 border transition-all cursor-pointer relative overflow-hidden",
                  claimedCoupons.has(coupon.id) 
                    ? activeCouponId === coupon.id 
                      ? "bg-orange-50 border-orange-200" 
                      : "bg-gray-50 border-gray-200"
                    : "bg-white border-dashed border-orange-300"
                )}
                onClick={() => {
                  if (!claimedCoupons.has(coupon.id)) {
                    setClaimedCoupons(prev => new Set(prev).add(coupon.id));
                  } else {
                    setActiveCouponId(activeCouponId === coupon.id ? null : coupon.id);
                  }
                }}
              >
                <div className="relative z-10">
                  <p className="text-xs font-bold text-orange-600">{coupon.name}</p>
                  <p className="text-xl font-black text-orange-600">
                    <span className="text-sm">¥</span>{coupon.amount}
                  </p>
                  <p className="text-[10px] text-gray-500">
                    {coupon.threshold > 0 ? `满${coupon.threshold}元可用` : '无门槛使用'}
                  </p>
                  <button className={cn(
                    "mt-2 text-[10px] px-2 py-1 rounded-full font-bold",
                    claimedCoupons.has(coupon.id)
                      ? activeCouponId === coupon.id ? "bg-orange-500 text-white" : "bg-gray-200 text-gray-600"
                      : "bg-orange-100 text-orange-600"
                  )}>
                    {claimedCoupons.has(coupon.id) 
                      ? activeCouponId === coupon.id ? '已选中' : '点击使用' 
                      : '立即领取'}
                  </button>
                </div>
                {/* Coupon decorative circles */}
                <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#F8F9FA] rounded-full border-r border-gray-100" />
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#F8F9FA] rounded-full border-l border-gray-100" />
              </div>
            ))}
          </div>
        </section>

        {/* Bill Lists */}
        <section className="space-y-4">
          {/* Unpaid Bills */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500" />
                未缴月账单
              </h2>
              <button 
                onClick={selectAllUnpaid}
                className="text-xs text-blue-600 font-medium"
              >
                全选
              </button>
            </div>
            <div className="space-y-2">
              {unpaidBills.map(bill => (
                <BillItem 
                  key={bill.id} 
                  bill={bill} 
                  isSelected={selectedBillIds.has(bill.id)}
                  onToggle={() => toggleBill(bill.id)}
                />
              ))}
            </div>
          </div>

          {/* Prepay Bills */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-500" />
                预缴月账单
              </h2>
            </div>
            <div className="space-y-2">
              {prepayBills.map(bill => (
                <BillItem 
                  key={bill.id} 
                  bill={bill} 
                  isSelected={selectedBillIds.has(bill.id)}
                  onToggle={() => toggleBill(bill.id)}
                />
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Sticky Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 pb-8 z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-500">已选 {selectedBillsCount} 个月</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xs font-bold text-red-500">合计: ¥</span>
                <span className="text-2xl font-black text-red-500">{finalTotal}</span>
              </div>
            </div>
            {is12MonthDiscount && (
              <div className="bg-orange-50 px-2 py-1 rounded text-[10px] text-orange-600 font-bold border border-orange-100">
                已享9.5折或延1个月
              </div>
            )}
          </div>
          <button 
            onClick={handlePay}
            className={cn(
              "px-8 py-3 rounded-full font-bold text-white transition-all shadow-lg active:scale-95",
              validation.valid ? "bg-blue-600 shadow-blue-200" : "bg-gray-300 shadow-none grayscale"
            )}
          >
            立即支付
          </button>
        </div>
        {!validation.valid && selectedBillIds.size > 0 && (
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] text-red-500 flex items-center gap-1 justify-center"
          >
            <Info className="w-3 h-3" /> {validation.message}
          </motion.p>
        )}
      </footer>

      {/* House Picker Modal */}
      <AnimatePresence>
        {showHousePicker && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40"
              onClick={() => setShowHousePicker(false)}
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[32px] z-50 p-6 pb-12"
            >
              <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6" />
              <h3 className="text-lg font-bold mb-4">选择房屋</h3>
              <div className="space-y-3">
                {HOUSES.map(house => (
                  <div 
                    key={house.id}
                    className={cn(
                      "p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between",
                      selectedHouse.id === house.id ? "border-blue-500 bg-blue-50" : "border-gray-100"
                    )}
                    onClick={() => {
                      setSelectedHouse(house);
                      setSelectedBillIds(new Set());
                      setShowHousePicker(false);
                    }}
                  >
                    <div>
                      <p className="font-bold">{house.address}</p>
                      <p className="text-xs text-gray-500">{house.owner} | {house.area}m²</p>
                    </div>
                    {selectedHouse.id === house.id && <CheckCircle2 className="w-5 h-5 text-blue-500" />}
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

interface BillItemProps {
  key?: React.Key;
  bill: Bill;
  isSelected: boolean;
  onToggle: () => void;
}

function BillItem({ bill, isSelected, onToggle }: BillItemProps) {
  return (
    <motion.div 
      whileTap={{ scale: 0.98 }}
      onClick={onToggle}
      className={cn(
        "bg-white rounded-2xl p-4 shadow-sm border transition-all cursor-pointer flex items-center gap-4",
        isSelected ? "border-blue-500 bg-blue-50/30" : "border-gray-100"
      )}
    >
      <div className={cn(
        "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
        isSelected ? "bg-blue-600 border-blue-600" : "border-gray-200"
      )}>
        {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
      </div>
      <div className="flex-1">
        <p className="text-sm font-bold">{bill.year}年{bill.month}月 物业费</p>
        {bill.isDiscounted && (
          <p className="text-[10px] text-orange-600 font-medium mt-0.5 flex items-center gap-1">
            <Tag className="w-3 h-3" /> {bill.discountText}
          </p>
        )}
      </div>
      <div className="text-right">
        <p className={cn(
          "text-sm font-bold",
          isSelected ? "text-blue-600" : "text-gray-900"
        )}>
          ¥{bill.amount.toFixed(2)}
        </p>
        <p className="text-[10px] text-gray-400">单价 ¥2.5/m²</p>
      </div>
    </motion.div>
  );
}
