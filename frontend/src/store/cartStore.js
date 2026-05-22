import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      // Table-specific carts: { tableId: { items: [], tableId: '' } }
      tableCarts: {},
      currentTableId: null,

      // Set current table and load its cart
      setCurrentTable: (tableId) => {
        set({ currentTableId: tableId });
        // Initialize cart for table if doesn't exist
        const { tableCarts } = get();
        if (!tableCarts[tableId]) {
          set({
            tableCarts: {
              ...tableCarts,
              [tableId]: { items: [], tableId }
            }
          });
        }
      },

      // Get current table's items
      items: () => {
        const { tableCarts, currentTableId } = get();
        if (!currentTableId || !tableCarts[currentTableId]) return [];
        return tableCarts[currentTableId].items || [];
      },

      // Add item to current table's cart
      addItem: (product) => {
        const { tableCarts, currentTableId } = get();
        if (!currentTableId) return;

        const currentCart = tableCarts[currentTableId] || { items: [], tableId: currentTableId };
        const existingItem = currentCart.items.find(item => item.product._id === product._id);
        const price = product.finalPrice || product.basePrice || product.price || 0;

        let updatedItems;
        if (existingItem) {
          updatedItems = currentCart.items.map(item =>
            item.product._id === product._id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          updatedItems = [...currentCart.items, { product, quantity: 1, price }];
        }

        set({
          tableCarts: {
            ...tableCarts,
            [currentTableId]: { items: updatedItems, tableId: currentTableId }
          }
        });
      },

      // Remove item from current table's cart
      removeItem: (productId) => {
        const { tableCarts, currentTableId } = get();
        if (!currentTableId) return;

        const currentCart = tableCarts[currentTableId];
        if (!currentCart) return;

        set({
          tableCarts: {
            ...tableCarts,
            [currentTableId]: {
              ...currentCart,
              items: currentCart.items.filter(item => item.product._id !== productId)
            }
          }
        });
      },

      // Update quantity for current table's cart
      updateQuantity: (productId, quantity) => {
        const { tableCarts, currentTableId } = get();
        if (!currentTableId) return;

        const currentCart = tableCarts[currentTableId];
        if (!currentCart) return;

        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }

        set({
          tableCarts: {
            ...tableCarts,
            [currentTableId]: {
              ...currentCart,
              items: currentCart.items.map(item =>
                item.product._id === productId ? { ...item, quantity } : item
              )
            }
          }
        });
      },

      // Clear current table's cart
      clearCart: () => {
        const { tableCarts, currentTableId } = get();
        if (!currentTableId) return;

        set({
          tableCarts: {
            ...tableCarts,
            [currentTableId]: { items: [], tableId: currentTableId }
          }
        });
      },

      // Get total for current table
      getTotal: () => {
        const items = get().items();
        return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      },

      // Get item count for a specific product
      getItemCount: (productId) => {
        const items = get().items();
        const item = items.find(item => item.product._id === productId);
        return item ? item.quantity : 0;
      },

      // Load existing order into cart
      loadOrderIntoCart: (tableId, orderItems) => {
        const { tableCarts } = get();
        const items = orderItems.map(item => ({
          product: item.product || { _id: item.product, name: item.name },
          quantity: item.quantity,
          price: item.price
        }));

        set({
          tableCarts: {
            ...tableCarts,
            [tableId]: { items, tableId }
          },
          currentTableId: tableId
        });
      }
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({ tableCarts: state.tableCarts })
    }
  )
);
