import React, { useMemo, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  CheckCircle2,
  Smartphone,
  Zap,
  CreditCard,
  Receipt,
  Banknote,
  Copy,
  Check,
} from 'lucide-react';
import {
  CartItem,
  EgyptianPaymentMethod,
  OrderReceipt,
} from '../types/store';
import {
  FREE_SHIPPING_THRESHOLD_EGP,
  GOVERNORATES,
} from '../data/products';
import {
  formatEgp,
  generateFawryReference,
  generateOrderNumber,
} from '../utils/format';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (variantId: string, delta: number) => void;
  onRemoveItem: (variantId: string) => void;
  onClearCart: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'receipt';

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [govId, setGovId] = useState(GOVERNORATES[0].id);
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  // Checkout customer fields
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<EgyptianPaymentMethod>('wallet');

  // Payment method specific fields
  const [walletNumber, setWalletNumber] = useState('');
  const [instapayRef, setInstapayRef] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [formError, setFormError] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const selectedGov =
    GOVERNORATES.find((g) => g.id === govId) ?? GOVERNORATES[0];

  const subtotalEgp = useMemo(
    () => items.reduce((sum, item) => sum + item.priceEgp * item.quantity, 0),
    [items]
  );

  const discountEgp = promoApplied ? Math.round(subtotalEgp * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotalEgp - discountEgp);
  const qualifiesFreeShipping = afterDiscount >= FREE_SHIPPING_THRESHOLD_EGP;
  const shippingEgp =
    items.length === 0 ? 0 : qualifiesFreeShipping ? 0 : selectedGov.shippingEgp;
  const totalEgp = afterDiscount + shippingEgp;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_EGP - afterDiscount
  );

  if (!isOpen) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (cleaned === 'BIO10' || cleaned === 'SOLVANE10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('كود غير صحيح — جرّب كود الطلاب: BIO10 لخصم 10%');
    }
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (customerName.trim().length < 3) {
      setFormError('يرجى كتابة الاسم الثلاثي بشكل صحيح.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^01[0125][0-9]{8}$/.test(cleanPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح مكون من 11 رقم (يبدأ بـ 010 أو 011 أو 012 أو 015).');
      return;
    }
    if (address.trim().length < 8) {
      setFormError('يرجى كتابة العنوان التفصيلي (المنطقة، الشارع، رقم العقار).');
      return;
    }

    let paymentDetailsLabel = '';
    let fawryCode: string | undefined;

    if (paymentMethod === 'wallet') {
      const cleanWallet = walletNumber.replace(/\s+/g, '');
      if (!/^01[0125][0-9]{8}$/.test(cleanWallet)) {
        setFormError('يرجى إدخال رقم المحفظة الإلكترونية الصحيح (11 رقم).');
        return;
      }
      paymentDetailsLabel = `محفظة إلكترونية (${cleanWallet})`;
    } else if (paymentMethod === 'instapay') {
      paymentDetailsLabel = instapayRef.trim()
        ? `إنستاباي InstaPay · مرجع: ${instapayRef.trim()}`
        : 'إنستاباي InstaPay (عنوان التحويل: solvane@instapay)';
    } else if (paymentMethod === 'card') {
      const digits = cardLast4.replace(/\D/g, '');
      if (digits.length < 12 || cardExpiry.trim().length < 4 || cardCvv.trim().length < 3) {
        setFormError('يرجى استكمال بيانات بطاقة ميزة / فيزا / ماستركارد.');
        return;
      }
      paymentDetailsLabel = `بطاقة بنكية منتهية بـ ${digits.slice(-4)} (بالجنيه المصري)`;
    } else if (paymentMethod === 'fawry') {
      fawryCode = generateFawryReference();
      paymentDetailsLabel = `خدمة فوري · كود الدفع المرجعي: ${fawryCode}`;
    } else {
      paymentDetailsLabel = 'الدفع نقداً عند الاستلام مع حق المعاينة';
    }

    const newReceipt: OrderReceipt = {
      orderNumber: generateOrderNumber(),
      createdAt: new Date().toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      customerName: customerName.trim(),
      phone: cleanPhone,
      governorate: selectedGov.name,
      address: address.trim(),
      paymentMethod,
      paymentDetailsLabel,
      fawryCode,
      items: [...items],
      subtotalEgp,
      discountEgp,
      shippingEgp,
      totalEgp,
    };

    setReceipt(newReceipt);
    onClearCart();
    setStep('receipt');
  };

  const handleCloseDrawer = () => {
    if (step === 'receipt') {
      setStep('cart');
      setReceipt(null);
    }
    onClose();
  };

  const handleCopy = (val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="سلة المشتريات وإتمام الدفع"
      onClick={handleCloseDrawer}
    >
      <div
        className="w-full max-w-xl h-full bg-[#150a05] border-r border-[#fbeee3]/18 text-[#fbeee3] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#fbeee3]/15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="العودة للسلة"
                className="w-9 h-9 rounded-xl border border-[#fbeee3]/20 grid place-items-center hover:border-[#f1b98a] cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2 className="font-ruqaa text-2xl text-[#fbeee3]">
                {step === 'cart' && 'سلة المشتريات'}
                {step === 'checkout' && 'إتمام الطلب والدفع المصري'}
                {step === 'receipt' && 'تم تأكيد طلبك بنجاح'}
              </h2>
              <div className="text-xs text-[#fbeee3]/55">
                {step === 'cart' && `${items.reduce((a, b) => a + b.quantity, 0)} قطع في السلة`}
                {step === 'checkout' && `الإجمالي المستحق: ${formatEgp(totalEgp)}`}
                {step === 'receipt' && `رقم الطلب ${receipt?.orderNumber}`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="إغلاق السلة"
            className="w-10 h-10 rounded-xl border border-[#fbeee3]/20 bg-[#190d07] hover:border-[#f1b98a]/60 grid place-items-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <p className="font-ruqaa text-2xl text-[#fbeee3]">
                    سلة المشتريات فارغة حالياً
                  </p>
                  <p className="text-sm text-[#fbeee3]/65">
                    اختر المجاهر أو نماذج الحمض النووي أو الشرائح الدراسية المناسبة لمرحلتك.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="px-6 py-3 rounded-xl bg-[#f6ece2] text-[#1d110a] text-sm font-medium cursor-pointer"
                  >
                    تصفح المتجر العلمي
                  </button>
                </div>
              ) : (
                <>
                  {/* Free Shipping Bar */}
                  <div className="rounded-xl border border-[#fbeee3]/15 bg-[#190d07] p-4">
                    <div className="flex items-center justify-between text-xs mb-2">
                      {qualifiesFreeShipping ? (
                        <span className="text-[#f1b98a] font-medium">
                          مبروك! حصلت على شحن مجاني داخل مصر
                        </span>
                      ) : (
                        <span className="text-[#fbeee3]/80">
                          أضف منتجات بقيمة{' '}
                          <strong className="text-[#f1b98a] tabular-nums">
                            {formatEgp(remainingForFreeShipping)}
                          </strong>{' '}
                          للحصول على شحن مجاني
                        </span>
                      )}
                      <span className="text-[#fbeee3]/50 tabular-nums">
                        {Math.min(
                          100,
                          Math.round(
                            (afterDiscount / FREE_SHIPPING_THRESHOLD_EGP) * 100
                          )
                        )}
                        %
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#150a05] overflow-hidden">
                      <div
                        className="h-full bg-[#f1b98a] transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            100,
                            (afterDiscount / FREE_SHIPPING_THRESHOLD_EGP) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.variantId}
                        className="flex gap-3.5 p-3.5 rounded-xl border border-[#fbeee3]/12 bg-[#190d07]"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 rounded-lg object-cover bg-[#120804] shrink-0"
                        />
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="text-[11px] text-[#f1b98a]">
                              {item.categoryLabel}
                            </div>
                            <h4 className="text-sm font-semibold text-[#fbeee3] truncate">
                              {item.name}
                            </h4>
                            <div className="text-xs text-[#fbeee3]/65 truncate">
                              {item.variantLabel}
                            </div>
                          </div>

                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#fbeee3] tabular-nums">
                              {formatEgp(item.priceEgp * item.quantity)}
                            </span>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.variantId, 1)}
                                aria-label="زيادة الكمية"
                                className="w-7 h-7 rounded-lg bg-[#f6ece2] text-[#1d110a] grid place-items-center cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-6 text-center text-xs tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.variantId, -1)}
                                aria-label="تقليل الكمية"
                                className="w-7 h-7 rounded-lg border border-[#fbeee3]/20 grid place-items-center cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.variantId)}
                                aria-label="حذف المنتج"
                                className="w-7 h-7 rounded-lg text-[#fbeee3]/50 hover:text-rose-400 grid place-items-center mr-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Governorate & Promo Code */}
                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="block text-xs text-[#fbeee3]/70 mb-1.5">
                        محافظة التوصيل (لحساب مصاريف الشحن)
                      </label>
                      <select
                        value={govId}
                        onChange={(e) => setGovId(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl border border-[#fbeee3]/18 bg-[#190d07] text-sm text-[#fbeee3] focus:outline-none focus:border-[#f1b98a]"
                      >
                        {GOVERNORATES.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name} — {formatEgp(g.shippingEgp)} ({g.deliveryDays})
                          </option>
                        ))}
                      </select>
                    </div>

                    <form onSubmit={handleApplyPromo} className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="كود خصم الطلاب (جرّب BIO10)"
                        className="flex-1 h-10 px-3 rounded-xl border border-[#fbeee3]/18 bg-[#190d07] text-xs text-[#fbeee3] placeholder:text-[#fbeee3]/40 focus:outline-none focus:border-[#f1b98a]"
                      />
                      <button
                        type="submit"
                        className="px-4 h-10 rounded-xl border border-[#fbeee3]/25 bg-[#1e1008] hover:border-[#f1b98a] text-xs font-medium cursor-pointer"
                      >
                        تطبيق
                      </button>
                    </form>
                    {promoError && (
                      <p className="text-xs text-amber-400">{promoError}</p>
                    )}
                    {promoApplied && (
                      <p className="text-xs text-emerald-400">
                        تم تفعيل خصم الطلاب 10% بنجاح!
                      </p>
                    )}
                  </div>
                </>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form
              id="egp-checkout-form"
              onSubmit={handleConfirmOrder}
              className="space-y-5"
            >
              {/* Customer Delivery Data */}
              <div className="space-y-3">
                <h3 className="font-ruqaa text-xl text-[#f1b98a]">
                  1. بيانات المستلم والشحن داخل مصر
                </h3>
                <div>
                  <label className="block text-xs text-[#fbeee3]/70 mb-1">
                    الاسم الكامل
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثال: أحمد محمود عبد الرحمن"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#fbeee3]/18 bg-[#190d07] text-sm text-[#fbeee3] focus:outline-none focus:border-[#f1b98a]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#fbeee3]/70 mb-1">
                      رقم الموبايل المصري
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#fbeee3]/18 bg-[#190d07] text-sm text-[#fbeee3] text-right focus:outline-none focus:border-[#f1b98a]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#fbeee3]/70 mb-1">
                      المحافظة
                    </label>
                    <select
                      value={govId}
                      onChange={(e) => setGovId(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-[#fbeee3]/18 bg-[#190d07] text-sm text-[#fbeee3] focus:outline-none focus:border-[#f1b98a]"
                    >
                      {GOVERNORATES.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#fbeee3]/70 mb-1">
                    العنوان التفصيلي
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="الحي / المركز، اسم الشارع، رقم العمارة والشقة"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#fbeee3]/18 bg-[#190d07] text-sm text-[#fbeee3] focus:outline-none focus:border-[#f1b98a]"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3 pt-2 border-t border-[#fbeee3]/12">
                <h3 className="font-ruqaa text-xl text-[#f1b98a]">
                  2. اختر وسيلة الدفع بالجنيه المصري
                </h3>

                <div className="grid grid-cols-1 gap-2">
                  {[
                    {
                      id: 'wallet' as const,
                      label: 'المحافظ الإلكترونية (فودافون كاش / أورنج / اتصالات)',
                      icon: Smartphone,
                    },
                    {
                      id: 'instapay' as const,
                      label: 'تحويل لحظي عبر إنستاباي (InstaPay)',
                      icon: Zap,
                    },
                    {
                      id: 'card' as const,
                      label: 'بطاقات ميزة / فيزا / ماستركارد (بالجنيه المصري)',
                      icon: CreditCard,
                    },
                    {
                      id: 'fawry' as const,
                      label: 'خدمة فوري (استخراج كود دفع فوري)',
                      icon: Receipt,
                    },
                    {
                      id: 'cod' as const,
                      label: 'الدفع نقداً عند الاستلام (Cash on Delivery)',
                      icon: Banknote,
                    },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(m.id);
                          setFormError('');
                        }}
                        className={`w-full p-3.5 rounded-xl border text-right flex items-center gap-3 transition-colors cursor-pointer ${
                          active
                            ? 'border-[#f1b98a] bg-[#27150b]'
                            : 'border-[#fbeee3]/15 bg-[#190d07] hover:border-[#fbeee3]/30'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-[#f1b98a] shrink-0" />
                        <span className="text-xs sm:text-sm font-medium text-[#fbeee3]">
                          {m.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Contextual Payment Fields */}
                <div className="p-4 rounded-xl border border-[#fbeee3]/15 bg-[#190d07] space-y-3">
                  {paymentMethod === 'wallet' && (
                    <div>
                      <label className="block text-xs text-[#fbeee3]/75 mb-1.5">
                        رقم المحفظة الإلكترونية (فودافون / أورنج / اتصالات كاش)
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={walletNumber}
                        onChange={(e) => setWalletNumber(e.target.value)}
                        placeholder="010xxxxxxxx"
                        className="w-full h-10 px-3 rounded-lg border border-[#fbeee3]/20 bg-[#150a05] text-sm text-[#fbeee3] text-right focus:outline-none focus:border-[#f1b98a]"
                      />
                      <p className="text-[11px] text-[#fbeee3]/55 mt-1.5">
                        سيصلك طلب تأكيد الدفع بقيمة {formatEgp(totalEgp)} على محفظتك لإدخال الرقم السري المتغير.
                      </p>
                    </div>
                  )}

                  {paymentMethod === 'instapay' && (
                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#150a05] border border-[#fbeee3]/12">
                        <span className="text-[#fbeee3]/70">عنوان التحويل (IPA):</span>
                        <button
                          type="button"
                          onClick={() => handleCopy('solvane@instapay')}
                          className="inline-flex items-center gap-1.5 font-mono text-[#f1b98a] cursor-pointer"
                        >
                          <span>solvane@instapay</span>
                          {copiedCode ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <div>
                        <label className="block text-[#fbeee3]/75 mb-1">
                          رقم مرجع التحويل (اختياري الآن)
                        </label>
                        <input
                          type="text"
                          value={instapayRef}
                          onChange={(e) => setInstapayRef(e.target.value)}
                          placeholder="مثال: IPN-948210"
                          className="w-full h-10 px-3 rounded-lg border border-[#fbeee3]/20 bg-[#150a05] text-sm text-[#fbeee3] focus:outline-none focus:border-[#f1b98a]"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'card' && (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-xs text-[#fbeee3]/75 mb-1">
                          رقم بطاقة ميزة / فيزا / ماستركارد
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          maxLength={19}
                          value={cardLast4}
                          onChange={(e) => setCardLast4(e.target.value)}
                          placeholder="5078 xxxx xxxx xxxx"
                          className="w-full h-10 px-3 rounded-lg border border-[#fbeee3]/20 bg-[#150a05] text-sm text-[#fbeee3] text-right tabular-nums focus:outline-none focus:border-[#f1b98a]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          dir="ltr"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="h-10 px-3 rounded-lg border border-[#fbeee3]/20 bg-[#150a05] text-sm text-[#fbeee3] text-center tabular-nums focus:outline-none focus:border-[#f1b98a]"
                        />
                        <input
                          type="password"
                          dir="ltr"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="CVV"
                          className="h-10 px-3 rounded-lg border border-[#fbeee3]/20 bg-[#150a05] text-sm text-[#fbeee3] text-center tabular-nums focus:outline-none focus:border-[#f1b98a]"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'fawry' && (
                    <p className="text-xs text-[#fbeee3]/80 leading-relaxed">
                      بمجرد الضغط على «تأكيد الطلب»، سيتم إصدار كود دفع مرجعي من فوري صالح لمدة 48 ساعة لسداد مبلغ{' '}
                      <strong className="text-[#f1b98a] tabular-nums">
                        {formatEgp(totalEgp)}
                      </strong>{' '}
                      نقداً في أقرب منفذ فوري.
                    </p>
                  )}

                  {paymentMethod === 'cod' && (
                    <p className="text-xs text-[#fbeee3]/80 leading-relaxed">
                      ادفع المبلغ الإجمالي{' '}
                      <strong className="text-[#f1b98a] tabular-nums">
                        {formatEgp(totalEgp)}
                      </strong>{' '}
                      نقداً لمندوب التوصيل عند الاستلام بعد التأكد من سلامة التغليف.
                    </p>
                  )}
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-950/40 text-xs text-rose-200">
                  {formError}
                </div>
              )}
            </form>
          )}

          {step === 'receipt' && receipt && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#f1b98a]/40 bg-[#190d07] p-6 text-center space-y-2">
                <CheckCircle2 className="w-11 h-11 text-[#f1b98a] mx-auto" />
                <div className="text-xs text-[#f1b98a] tabular-nums">
                  رقم الطلب: {receipt.orderNumber} · {receipt.createdAt}
                </div>
                <h3 className="font-ruqaa text-3xl text-[#fbeee3]">
                  شكراً لطلبك من سولفين
                </h3>
                <p className="text-xs text-[#fbeee3]/75">
                  سيتم تجهيز الشحنة وإرسال رسالة متابعة إلى {receipt.phone}
                </p>
              </div>

              {receipt.fawryCode && (
                <div className="rounded-xl border border-[#f1b98a]/50 bg-[#27150b] p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#f1b98a]">
                      كود الدفع المرجعي عبر فوري (صالح 48 ساعة)
                    </div>
                    <div className="text-xl font-mono font-bold text-[#fbeee3] tabular-nums mt-1">
                      {receipt.fawryCode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(receipt.fawryCode!)}
                    className="px-3 py-2 rounded-lg bg-[#f6ece2] text-[#1d110a] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'تم النسخ' : 'نسخ الكود'}</span>
                  </button>
                </div>
              )}

              <div className="rounded-xl border border-[#fbeee3]/15 bg-[#190d07] p-4 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#fbeee3]/55">المستلم:</span>
                  <span>{receipt.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#fbeee3]/55">المحافظة والعنوان:</span>
                  <span className="text-left max-w-[60%]">
                    {receipt.governorate} — {receipt.address}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#fbeee3]/55">وسيلة الدفع:</span>
                  <span className="text-[#f1b98a]">{receipt.paymentDetailsLabel}</span>
                </div>
                <div className="h-px bg-[#fbeee3]/12 my-2" />
                {receipt.items.map((it) => (
                  <div key={it.variantId} className="flex justify-between gap-2">
                    <span className="text-[#fbeee3]/85">
                      {it.name} ({it.variantLabel}) × {it.quantity}
                    </span>
                    <span className="tabular-nums shrink-0">
                      {formatEgp(it.priceEgp * it.quantity)}
                    </span>
                  </div>
                ))}
                <div className="h-px bg-[#fbeee3]/12 my-2" />
                <div className="flex justify-between text-sm font-semibold text-[#f1b98a]">
                  <span>الإجمالي النهائي المدفوع / المستحق</span>
                  <span className="tabular-nums">{formatEgp(receipt.totalEgp)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Sticky Footer */}
        {step !== 'receipt' && items.length > 0 && (
          <div className="px-5 sm:px-6 py-4 border-t border-[#fbeee3]/15 bg-[#190d07] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#fbeee3]/70">
                <span>المجموع الفرعي</span>
                <span className="tabular-nums">{formatEgp(subtotalEgp)}</span>
              </div>
              {discountEgp > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>خصم الطلاب (BIO10)</span>
                  <span className="tabular-nums">- {formatEgp(discountEgp)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#fbeee3]/70">
                <span>الشحن ({selectedGov.name})</span>
                <span className="tabular-nums">
                  {shippingEgp === 0 ? 'مجاني' : formatEgp(shippingEgp)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#fbeee3] pt-2 border-t border-[#fbeee3]/12">
                <span>الإجمالي</span>
                <span className="text-[#f1b98a] tabular-nums">
                  {formatEgp(totalEgp)}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full h-12 rounded-xl bg-[#f6ece2] hover:bg-white text-[#1d110a] font-medium text-sm transition-colors cursor-pointer"
              >
                متابعة لإتمام الطلب والدفع المصري
              </button>
            ) : (
              <button
                type="submit"
                form="egp-checkout-form"
                className="w-full h-12 rounded-xl bg-[#f6ece2] hover:bg-white text-[#1d110a] font-medium text-sm transition-colors cursor-pointer"
              >
                تأكيد الطلب ({formatEgp(totalEgp)})
              </button>
            )}
          </div>
        )}

        {step === 'receipt' && (
          <div className="px-5 sm:px-6 py-4 border-t border-[#fbeee3]/15 bg-[#190d07]">
            <button
              type="button"
              onClick={handleCloseDrawer}
              className="w-full h-12 rounded-xl bg-[#f6ece2] hover:bg-white text-[#1d110a] font-medium text-sm transition-colors cursor-pointer"
            >
              العودة لتصفح المتجر
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
