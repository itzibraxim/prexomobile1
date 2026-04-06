export interface StockItem {
  id: string;
  model: string;
  brand: string;
  condition: 'New' | 'Pre-owned' | 'Refurbished';
  price: number;
  wholesalePrice: number;
  quantity: number;
  specs: string;
  image?: string;
  status: 'Available' | 'Sold';
}

export interface CartItem extends StockItem {
  cartQuantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethod: 'COD' | 'UPI' | 'Bank' | 'Card';
  trackingId: string;
  deliveryDate: string;
  timestamp: number;
}

export interface Dealer {
  id: string;
  shopName: string;
  mobileNumber: string;
  joinedDate: string;
}

export const MOCK_STOCK: StockItem[] = [
  {
    id: '1',
    model: 'iPhone 15 Pro Max',
    brand: 'Apple',
    condition: 'New',
    price: 149900,
    wholesalePrice: 135000,
    quantity: 15,
    specs: '256GB, Natural Titanium',
    status: 'Available',
    image: 'https://picsum.photos/seed/iphone15/400/400'
  },
  {
    id: '2',
    model: 'Galaxy S24 Ultra',
    brand: 'Samsung',
    condition: 'New',
    price: 129999,
    wholesalePrice: 115000,
    quantity: 8,
    specs: '512GB, Titanium Gray',
    status: 'Available',
    image: 'https://picsum.photos/seed/s24/400/400'
  },
  {
    id: '3',
    model: 'iPhone 13',
    brand: 'Apple',
    condition: 'Pre-owned',
    price: 38000,
    wholesalePrice: 32000,
    quantity: 25,
    specs: '128GB, Midnight, 90% Battery',
    status: 'Available',
    image: 'https://picsum.photos/seed/iphone13/400/400'
  },
  {
    id: '4',
    model: 'Pixel 8 Pro',
    brand: 'Google',
    condition: 'New',
    price: 99999,
    wholesalePrice: 88000,
    quantity: 12,
    specs: '128GB, Bay Blue',
    status: 'Available',
    image: 'https://picsum.photos/seed/pixel8/400/400'
  },
  {
    id: '5',
    model: 'iPhone 14 Pro',
    brand: 'Apple',
    condition: 'Refurbished',
    price: 85000,
    wholesalePrice: 75000,
    quantity: 5,
    specs: '256GB, Space Black',
    status: 'Available',
    image: 'https://picsum.photos/seed/iphone14pro/400/400'
  }
];
