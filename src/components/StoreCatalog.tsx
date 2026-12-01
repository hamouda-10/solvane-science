import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Plus,
  Minus,
  Layers,
  Microscope,
  ArrowUpDown,
} from 'lucide-react';
import { CATEGORY_LABELS, PRODUCT_FAMILIES } from '../data/products';
import {
  CartItem,
  ProductCategory,
  ProductFamily,
  ProductVariant,
} from '../types/store';
import { formatEgp } from '../utils/format';
import { ProductCompareModal } from './ProductCompareModal';

interface StoreCatalogProps {
  cartItems: CartItem[];
  onAddToCart: (family: ProductFamily, variant: ProductVariant) => void;
  onUpdateQty: (variantId: string, delta: number) => void;
  highlightedFamilyId: string | null;
  onClearHighlight: () => void;
}

type SortOption = 'default' | 'price-asc' | 'price-desc';

export const StoreCatalog: React.FC<StoreCatalogProps> = ({
  cartItems,
  onAddToCart,
  onUpdateQty,
  highlightedFamilyId,
  onClearHighlight,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [selectedVariantByFamily, setSelectedVariantByFamily] = useState<
    Record<string, string>
  >(() => {
    const initial: Record<string, string> = {};
    PRODUCT_FAMILIES.forEach((f) => {
      initial[f.id] = f.variants[0].id;
    });
    return initial;
  });
  const [compareFamily, setCompareFamily] = useState<ProductFamily | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const categories = Object.keys(CATEGORY_LABELS) as Array<'all' | ProductCategory>;

  const filteredFamilies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCT_FAMILIES.filter((family) => {
      if (highlightedFamilyId && family.id !== highlightedFamilyId) {
        return false;
      }
      if (activeCategory !== 'all' && family.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      const inFamily =
        family.name.toLowerCase().includes(q) ||
        family.subtitle.toLowerCase().includes(q) ||
        family.studyTopic.toLowerCase().includes(q) ||
        family.categoryLabel.toLowerCase().includes(q);
      const inVariants = family.variants.some(
        (v) =>
          v.label.toLowerCase().includes(q) ||
          v.academicLevel.toLowerCase().includes(q) ||
          v.specSummary.toLowerCase().includes(q)
      );
      return inFamily || inVariants;
    });

    if (sortBy === 'default') return list;

    return [...list].sort((a, b) => {
      const varA =
        a.variants.find((v) => v.id === selectedVariantByFamily[a.id]) ??
        a.variants[0];
      const varB =
        b.variants.find((v) => v.id === selectedVariantByFamily[b.id]) ??
        b.variants[0];
      return sortBy === 'price-asc'
        ? varA.priceEgp - varB.priceEgp
        : varB.priceEgp - varA.priceEgp;
    });
  }, [activeCategory, searchQuery, sortBy, selectedVariantByFamily, highlightedFamilyId]);

  const handleSelectVariant = (familyId: string, variantId: string) => {
    setSelectedVariantByFamily((prev) => ({ ...prev, [familyId]: variantId }));
  };

  return (
    <section
      id="catalog"
      className="relative py-20 sm:py-28 px-5 sm:px-10 max-w-[1440px] mx-auto border-t border-[#fbeee3]/12"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
        <div className="max-w-2xl">
          <div className="text-xs sm:text-sm text-[#f1b98a] mb-3">
            متجر سولفين التعليمي · أسعار شاملة بالجنيه المصري (ج.م)
          </div>
          <h2 className="font-ruqaa text-3xl sm:text-5xl text-[#fbeee3] leading-snug">
            أدوات الأحياء والعلوم بإصدارات متعددة لكل مرحلة دراسية
          </h2>
          <p className="text-sm sm:text-base text-[#fbeee3]/75 mt-4 leading-relaxed">
            كل عائلة منتجات تضم 3 إصدارات متدرجة (طلابي، جامعي، ومعملي) لتختار السعر والمواصفات الأنسب لدراستك أو مختبرك، مع إمكانية مقارنة الإصدارات المتشابهة مباشرة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#fbeee3]/70">
          <span>18 منتج وإصدار دراسي</span>
          <span aria-hidden="true">·</span>
          <span>ضمان حتى 5 سنوات</span>
          <span aria-hidden="true">·</span>
          <span>شحن مجاني فوق 3,500 ج.م</span>
        </div>
      </div>

      {/* Interactive Filter, Search & Sort Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-8 mb-10 border-b border-[#fbeee3]/12">
        {/* Category Tabs */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="تصنيفات المنتجات العلمية"
        >
          {categories.map((cat) => {
            const active = activeCategory === cat && !highlightedFamilyId;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onClearHighlight();
                  setActiveCategory(cat);
                }}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#f6ece2] text-[#1d110a]'
                    : 'bg-[#1e1008] text-[#fbeee3]/75 hover:text-[#fbeee3] border border-[#fbeee3]/12'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>

        {/* Search & Price Sort */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {highlightedFamilyId && (
            <button
              type="button"
              onClick={onClearHighlight}
              className="px-3.5 py-2.5 rounded-xl border border-[#f1b98a]/40 bg-[#f1b98a]/10 text-xs text-[#f1b98a] hover:bg-[#f1b98a]/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              عرض كل المنتجات
            </button>
          )}

          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#fbeee3]/45 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onClearHighlight();
                setSearchQuery(e.target.value);
              }}
              placeholder="ابحث عن مجهر، DNA، شرائح..."
              aria-label="ابحث في منتجات الأحياء والعلوم"
              className="w-full h-10 pr-10 pl-3 rounded-xl border border-[#fbeee3]/18 bg-[#190d07] text-sm text-[#fbeee3] placeholder:text-[#fbeee3]/40 focus:outline-none focus:border-[#f1b98a]"
            />
          </div>

          <div className="relative flex items-center">
            <ArrowUpDown className="w-4 h-4 text-[#fbeee3]/55 absolute right-3.5 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="ترتيب المنتجات حسب السعر"
              className="h-10 pr-9 pl-4 rounded-xl border border-[#fbeee3]/18 bg-[#190d07] text-sm text-[#fbeee3] focus:outline-none focus:border-[#f1b98a] cursor-pointer"
            >
              <option value="default">الترتيب الافتراضي</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredFamilies.length === 0 ? (
        <div className="rounded-2xl border border-[#fbeee3]/15 bg-[#190d07] p-12 text-center">
          <p className="font-ruqaa text-2xl text-[#fbeee3]">
            لا توجد نتائج مطابقة لبحثك
          </p>
          <p className="text-sm text-[#fbeee3]/65 mt-2">
            جرّب البحث بكلمات مثل: مجهر، DNA، شرائح، قلب، أطلس، ماصة.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
              onClearHighlight();
            }}
            className="mt-5 px-5 py-2.5 rounded-xl bg-[#f6ece2] text-[#1d110a] text-sm font-medium cursor-pointer"
          >
            إعادة ضبط الفلتر
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredFamilies.map((family) => {
            const activeVariantId =
              selectedVariantByFamily[family.id] ?? family.variants[0].id;
            const activeVariant =
              family.variants.find((v) => v.id === activeVariantId) ??
              family.variants[0];
            const cartEntry = cartItems.find(
              (item) => item.variantId === activeVariant.id
            );
            const isImgBroken = failedImages[family.id];

            return (
              <article
                key={family.id}
                className="group flex flex-col rounded-2xl border border-[#fbeee3]/15 bg-[#190d07] overflow-hidden transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-0.5 hover:border-[#fbeee3]/28"
              >
                {/* 4:3 Studio Product Image */}
                <div className="relative aspect-[4/3] w-full bg-[#120804] overflow-hidden border-b border-[#fbeee3]/10">
                  {!isImgBroken ? (
                    <img
                      src={family.image}
                      alt={family.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [family.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#231209] to-[#120804]">
                      <Microscope className="w-10 h-10 text-[#f1b98a]/70 mb-3" />
                      <span className="font-ruqaa text-xl text-[#fbeee3]">
                        {family.name}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#190d07] to-transparent pointer-events-none" />
                </div>

                {/* Card Body */}
                <div className="flex flex-col flex-1 p-5 sm:p-6">
                  {/* Quiet Unboxed Metadata */}
                  <div className="flex items-center gap-2 text-xs text-[#fbeee3]/55 mb-2">
                    <span className="text-[#f1b98a]">{family.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{family.variants.length} إصدارات متاحة</span>
                  </div>

                  <h3 className="font-ruqaa text-2xl text-[#fbeee3] leading-snug">
                    {family.name}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#fbeee3]/70 mt-2 leading-relaxed line-clamp-2">
                    {family.description}
                  </p>

                  {/* Selectable Variants of the Same Product Type */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs text-[#fbeee3]/55 mb-2">
                      <span>اختر الإصدار / الموديل:</span>
                      <button
                        type="button"
                        onClick={() => setCompareFamily(family)}
                        className="inline-flex items-center gap-1 text-[#f1b98a] hover:underline cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                        <span>مقارنة الإصدارات</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5">
                      {family.variants.map((variant) => {
                        const isSelected = variant.id === activeVariant.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => handleSelectVariant(family.id, variant.id)}
                            className={`w-full text-right px-3 py-2 rounded-xl border text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                              isSelected
                                ? 'border-[#f1b98a]/70 bg-[#27150b] text-[#fbeee3]'
                                : 'border-[#fbeee3]/12 bg-[#150a05]/60 text-[#fbeee3]/70 hover:border-[#fbeee3]/28'
                            }`}
                          >
                            <span className="font-medium truncate">
                              {variant.label}
                            </span>
                            <span className="tabular-nums text-[#f1b98a] shrink-0 font-semibold">
                              {formatEgp(variant.priceEgp)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Variant Summary & Academic Level */}
                  <div className="mt-4 pt-4 border-t border-[#fbeee3]/12 text-xs text-[#fbeee3]/75 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#fbeee3]/50">المستوى الدراسي:</span>
                      <span className="text-[#fbeee3] text-left">
                        {activeVariant.academicLevel}
                      </span>
                    </div>
                    <div className="text-[#fbeee3]/65 leading-relaxed">
                      {activeVariant.specSummary}
                    </div>
                  </div>

                  {/* Price & Action Footer */}
                  <div className="mt-auto pt-5 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-[#fbeee3] tabular-nums">
                          {formatEgp(activeVariant.priceEgp)}
                        </span>
                        {activeVariant.oldPriceEgp && (
                          <span className="text-xs text-[#fbeee3]/40 line-through tabular-nums">
                            {formatEgp(activeVariant.oldPriceEgp)}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#f1b98a]/85 mt-0.5">
                        متوفر للشحن الفوري · {activeVariant.warranty}
                      </div>
                    </div>

                    {cartEntry ? (
                      <div className="flex items-center gap-2 rounded-xl border border-[#f1b98a]/50 bg-[#27150b] p-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(activeVariant.id, 1)}
                          aria-label="زيادة الكمية"
                          className="w-8 h-8 rounded-lg bg-[#f6ece2] text-[#1d110a] grid place-items-center cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold tabular-nums text-[#fbeee3]">
                          {cartEntry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(activeVariant.id, -1)}
                          aria-label="تقليل الكمية"
                          className="w-8 h-8 rounded-lg border border-[#fbeee3]/20 text-[#fbeee3] grid place-items-center hover:bg-[#150a05] cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToCart(family, activeVariant)}
                        className="h-11 px-4 rounded-xl bg-[#f6ece2] hover:bg-white text-[#1d110a] text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Layers className="w-4 h-4" />
                        <span>أضف للسلة</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      <ProductCompareModal
        family={compareFamily}
        onClose={() => setCompareFamily(null)}
        onAddToCart={onAddToCart}
        cartItems={cartItems}
      />
    </section>
  );
};
