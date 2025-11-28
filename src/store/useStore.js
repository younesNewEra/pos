import { create } from 'zustand';

const useStore = create((set) => ({
    cart: [],
    addToCart: (product) => set((state) => {
        const existingItem = state.cart.find((item) => item.id === product.id && item.size === product.size);
        if (existingItem) {
            return {
                cart: state.cart.map((item) =>
                    item.id === product.id && item.size === product.size
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                ),
            };
        }
        return { cart: [...state.cart, { ...product, quantity: 1 }] };
    }),
    removeFromCart: (productId, size) => set((state) => ({
        cart: state.cart.filter((item) => !(item.id === productId && item.size === size)),
    })),
    updateQuantity: (productId, size, quantity) => set((state) => ({
        cart: state.cart.map((item) =>
            item.id === productId && item.size === size
                ? { ...item, quantity: Math.max(0, quantity) }
                : item
        ),
    })),
    clearCart: () => set({ cart: [] }),
    darkMode: false,
    toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
}));

export default useStore;
