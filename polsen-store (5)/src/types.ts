export interface Product {
  id: number;
  name: string;
  brand: string;
  section: string;
  category: string;
  price: number;
  image: string;
  description: string;
  sizes: string[];
  colors: string[];
  is_new: boolean;
  is_sale: boolean;
  stock?: number;
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}
