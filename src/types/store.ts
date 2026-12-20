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
