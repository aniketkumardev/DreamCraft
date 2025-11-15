import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  eventId: string;
  eventTitle: string;
  ticketId: string;
  ticketType: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  eventDate?: string;
  eventTime?: string;
  venue?: string;
}

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  addToCart: (item: CartItem) => void;
  removeFromCart: (eventId: string, ticketId: string) => void;
  updateQuantity: (eventId: string, ticketId: string, quantity: number) => void;
  clearCart: () => void;
  calculateTotals: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      totalItems: 0,
      totalPrice: 0,
      
      addToCart: (item) => {
        const currentItems = get().items;
        const existingItemIndex = currentItems.findIndex(
          (i) => i.eventId === item.eventId && i.ticketId === item.ticketId
        );
        
        let newItems;
        if (existingItemIndex >= 0) {
          // Item exists, update quantity
          newItems = [...currentItems];
          newItems[existingItemIndex].quantity += item.quantity;
        } else {
          // New item
          newItems = [...currentItems, item];
        }
        
        set({ items: newItems });
        get().calculateTotals();
      },
      
      removeFromCart: (eventId, ticketId) => {
        const newItems = get().items.filter(
          (item) => !(item.eventId === eventId && item.ticketId === ticketId)
        );
        set({ items: newItems });
        get().calculateTotals();
      },
      
      updateQuantity: (eventId, ticketId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(eventId, ticketId);
          return;
        }
        
        const newItems = get().items.map((item) =>
          item.eventId === eventId && item.ticketId === ticketId
            ? { ...item, quantity }
            : item
        );
        set({ items: newItems });
        get().calculateTotals();
      },
      
      clearCart: () => {
        set({ items: [], totalItems: 0, totalPrice: 0 });
      },
      
      calculateTotals: () => {
        const items = get().items;
        const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        set({ totalItems, totalPrice });
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);