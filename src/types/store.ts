export interface StoreCategory {
  id: string;
  label: string;
  image: string;
  width: number;
  height: number;
  alt: string;
}

export interface StoreProduct {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  unit: string;
  price: number;
  image: string;
  width: number;
  height: number;
  alt: string;
  description: string;
}

export interface CartItem {
  lineKey: string;
  productId: string;
  qty: number;
  note: string;
}

export interface CartLine {
  lineKey: string;
  productId: string;
  product: StoreProduct;
  qty: number;
  note: string;
  lineSubtotal: number;
}

export interface CartTotals {
  lines: CartLine[];
  totalQty: number;
  subtotal: number;
}

export interface CustomOrderInput {
  name: string;
  eventType: string;
  eventDate: string;
  note: string;
}

export interface CustomOrderValidation {
  valid: boolean;
  errors: Partial<Record<keyof CustomOrderInput, string>>;
}
