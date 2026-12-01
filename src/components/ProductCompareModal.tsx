import React from 'react';
import { X, Check, Plus } from 'lucide-react';
import { CartItem, ProductFamily, ProductVariant } from '../types/store';
import { formatEgp } from '../utils/format';

interface ProductCompareModalProps {
  family: ProductFamily | null;
  onClose: () => void;
  onAddToCart: (family: ProductFamily, variant: ProductVariant) => void;
  cartItems: CartItem[];
}

export const ProductCompareModal: React.FC<ProductCompareModalProps> = ({
  family,
  onClose,
  onAddToCart,
  cartItems,
}) => {
  if (!family) return null;

  const specKeys = Array.from(
    new Set(family.variants.flatMap((v) => v.specs.map((s) => s.key)))
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#fbeee3]/20 bg-[#190d07] text-[#fbeee3] p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#fbeee3]/15">
          <div>
            <div className="text-xs text-[#f1b98a] mb-1.5">
              {family.categoryLabel} · مقارنة الإصدارات المتشابهة
            </div>
            <h3
              id="compare-modal-title"
              className="font-ruqaa text-2xl sm:text-3xl text-[#fbeee3]"
            >
              {family.name}
            </h3>
            <p className="text-sm text-[#fbeee3]/70 mt-1">{family.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة المقارنة"
            className="w-10 h-10 rounded-xl border border-[#fbeee3]/20 bg-[#150a05] hover:border-[#f1b98a]/50 grid place-items-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 text-[#fbeee3]" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {family.variants.map((variant, idx) => {
            const inCart = cartItems.find((i) => i.variantId === variant.id);
            return (
              <div
                key={variant.id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                  idx === 1
                    ? 'border-[#f1b98a]/50 bg-[#21120a]'
                    : 'border-[#fbeee3]/15 bg-[#150a05]/80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#fbeee3]/60 mb-2">
                    <span>الإصدار 0{idx + 1}</span>
                    <span>{variant.warranty}</span>
                  </div>

                  <h4 className="font-semibold text-base text-[#fbeee3]">
                    {variant.label}
                  </h4>

                  <div className="mt-3 flex items-baseline gap-2.5">
                    <span className="text-2xl font-semibold text-[#f1b98a] tabular-nums">
                      {formatEgp(variant.priceEgp)}
                    </span>
                    {variant.oldPriceEgp && (
                      <span className="text-xs text-[#fbeee3]/45 line-through tabular-nums">
                        {formatEgp(variant.oldPriceEgp)}
                      </span>
                    )}
                  </div>

                  <div className="mt-2 text-xs text-[#fbeee3]/75">
                    مناسب لـ: {variant.academicLevel}
                  </div>

                  <div className="my-4 h-px bg-[#fbeee3]/12" />

                  <dl className="space-y-3 text-xs">
                    {specKeys.map((key) => {
                      const match = variant.specs.find((s) => s.key === key);
                      return (
                        <div key={key} className="flex flex-col gap-0.5">
                          <dt className="text-[#fbeee3]/50">{key}</dt>
                          <dd className="text-[#fbeee3]/90 leading-relaxed">
                            {match ? match.value : '—'}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToCart(family, variant)}
                  className={`mt-6 w-full h-11 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    inCart
                      ? 'border border-[#f1b98a]/60 bg-[#f1b98a]/15 text-[#fbeee3]'
                      : 'bg-[#f6ece2] text-[#1d110a] hover:bg-white'
                  }`}
                >
                  {inCart ? (
                    <>
                      <Check className="w-4 h-4 text-[#f1b98a]" />
                      <span>في السلة ({inCart.quantity}) · أضف المزيد</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>أضف هذا الإصدار للسلة</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
