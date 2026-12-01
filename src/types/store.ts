export type ProductCategory =
  | 'microscopes'
  | 'models'
  | 'slides'
  | 'atlases'
  | 'labware';

export interface ProductVariant {
  id: string;
  label: string;
  specSummary: string;
  academicLevel: string;
  priceEgp: number;
  oldPriceEgp?: number;
  inStock: boolean;
  warranty: string;
  specs: {
    key: string;
    value: string;
  }[];
}

export interface ProductFamily {
  id: string;
  category: ProductCategory;
  categoryLabel: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  studyTopic: string;
  variants: ProductVariant[];
}

export interface CartItem {
  familyId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  categoryLabel: string;
  image: string;
  priceEgp: number;
  quantity: number;
}

export type EgyptianPaymentMethod =
  | 'wallet'
  | 'instapay'
  | 'card'
  | 'fawry'
  | 'cod';

export interface GovernorateOption {
  id: string;
  name: string;
  shippingEgp: number;
  deliveryDays: string;
}

export interface OrderReceipt {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  paymentMethod: EgyptianPaymentMethod;
  paymentDetailsLabel: string;
  fawryCode?: string;
  items: CartItem[];
  subtotalEgp: number;
  discountEgp: number;
  shippingEgp: number;
  totalEgp: number;
}
