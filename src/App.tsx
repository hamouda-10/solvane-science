import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import { HeroSection } from './components/HeroSection';
import { StoreCatalog } from './components/StoreCatalog';
import { BiologyStudyHub } from './components/BiologyStudyHub';
import { PaymentMethodsSection } from './components/PaymentMethodsSection';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { SolvaneLogoMark } from './components/SolvaneLogo';
import { CartItem, ProductFamily, ProductVariant } from './types/store';
import { formatEgp } from './utils/format';

const CART_STORAGE_KEY = 'solvane_ar_cart_v1';

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [highlightedFamilyId, setHighlightedFamilyId] = useState<string | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotalEgp = useMemo(
    () =>
      cartItems.reduce((sum, item) => sum + item.priceEgp * item.quantity, 0),
    [cartItems]
  );

  const handleScrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleAddToCart = useCallback(
    (family: ProductFamily, variant: ProductVariant) => {
      setCartItems((prev) => {
        const existing = prev.find((i) => i.variantId === variant.id);
        if (existing) {
          return prev.map((i) =>
            i.variantId === variant.id
              ? { ...i, quantity: i.quantity + 1 }
              : i
          );
        }
        return [
          ...prev,
          {
            familyId: family.id,
            variantId: variant.id,
            name: family.name,
            variantLabel: variant.label,
            categoryLabel: family.categoryLabel,
            image: family.image,
            priceEgp: variant.priceEgp,
            quantity: 1,
          },
        ];
      });

      setToastMessage(`تمت إضافة «${variant.label}» إلى السلة`);
    },
    []
  );

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const handleUpdateQty = useCallback((variantId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((variantId: string) => {
    setCartItems((prev) => prev.filter((i) => i.variantId !== variantId));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const handleExploreRelatedProduct = useCallback(
    (familyId: string) => {
      setHighlightedFamilyId(familyId);
      handleScrollToSection('catalog');
    },
    [handleScrollToSection]
  );

  return (
    <div id="top" className="min-h-screen bg-[#150a05] text-[#fbeee3]">
      {/* Hero with Cracking DNA Helix Video Loop & Ruq'ah Typography */}
      <HeroSection
        cartCount={cartCount}
        cartSubtotalEgp={cartSubtotalEgp}
        onOpenCart={() => setIsCartOpen(true)}
        onScrollToSection={handleScrollToSection}
      />

      {/* Main Content */}
      <main>
        <StoreCatalog
          cartItems={cartItems}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
          highlightedFamilyId={highlightedFamilyId}
          onClearHighlight={() => setHighlightedFamilyId(null)}
        />

        <BiologyStudyHub
          onExploreRelatedProduct={handleExploreRelatedProduct}
        />

        <PaymentMethodsSection />
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#fbeee3]/12 bg-[#120804] py-10 px-5 sm:px-10">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <SolvaneLogoMark className="w-7 h-7" />
            <span className="font-ruqaa text-xl text-[#fbeee3]">سولفين</span>
            <span className="text-xs text-[#fbeee3]/50">
              · علوم الأحياء والأدوات الدراسية في مصر
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#fbeee3]/70">
            <button
              type="button"
              onClick={() => handleScrollToSection('catalog')}
              className="hover:text-[#fbeee3] cursor-pointer"
            >
              المتجر العلمي
            </button>
            <button
              type="button"
              onClick={() => handleScrollToSection('study-hub')}
              className="hover:text-[#fbeee3] cursor-pointer"
            >
              مختبر الأحياء
            </button>
            <button
              type="button"
              onClick={() => handleScrollToSection('payment-methods')}
              className="hover:text-[#fbeee3] cursor-pointer"
            >
              طرق الدفع المصرية
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="text-[#f1b98a] hover:underline cursor-pointer"
            >
              سلة المشتريات ({cartCount})
            </button>
          </div>

          <div className="text-xs text-[#fbeee3]/45">
            © 2026 سولفين · جميع الأسعار بالجنيه المصري
          </div>
        </div>
      </footer>

      {/* Cart & Egyptian Local Payment Checkout Drawer */}
      <CartCheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Non-intrusive Add-to-Cart Toast */}
      {toastMessage && !isCartOpen && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-40 flex items-center gap-3 px-4 py-3 rounded-xl border border-[#f1b98a]/40 bg-[#190d07]/95 backdrop-blur-md shadow-xl text-xs sm:text-sm text-[#fbeee3]"
        >
          <Check className="w-4 h-4 text-[#f1b98a] shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setIsCartOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f6ece2] text-[#1d110a] font-medium text-xs cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>السلة ({formatEgp(cartSubtotalEgp)})</span>
          </button>
        </div>
      )}
    </div>
  );
}
