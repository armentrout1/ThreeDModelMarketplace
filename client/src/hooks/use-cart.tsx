import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Model } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

type CartItem = {
  model: Model;
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  addToCart: (model: Model) => void;
  removeFromCart: (modelId: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  checkout: () => Promise<{success: boolean, checkoutUrl?: string}>;
  isCheckingOut: boolean;
};

const CartContext = createContext<CartContextType | null>(null);

const CART_STORAGE_KEY = '3d-model-hub-cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const { toast } = useToast();

  // Load cart from local storage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error parsing cart from local storage:', error);
        localStorage.removeItem(CART_STORAGE_KEY);
      }
    }
  }, []);

  // Save cart to local storage when it changes
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (model: Model) => {
    setItems((prevItems) => {
      // Check if model is already in cart
      const existingItemIndex = prevItems.findIndex(item => item.model.id === model.id);
      
      if (existingItemIndex >= 0) {
        // Model already in cart, update quantity
        const newItems = [...prevItems];
        newItems[existingItemIndex] = {
          ...newItems[existingItemIndex],
          quantity: newItems[existingItemIndex].quantity + 1
        };
        
        toast({
          title: 'Cart updated',
          description: `Increased quantity of "${model.title}" in your cart.`
        });
        
        return newItems;
      } else {
        // Add new model to cart
        toast({
          title: 'Added to cart',
          description: `"${model.title}" has been added to your cart.`
        });
        
        return [...prevItems, { model, quantity: 1 }];
      }
    });
  };

  const removeFromCart = (modelId: number) => {
    setItems((prevItems) => {
      const itemToRemove = prevItems.find(item => item.model.id === modelId);
      if (itemToRemove) {
        toast({
          title: 'Removed from cart',
          description: `"${itemToRemove.model.title}" has been removed from your cart.`
        });
      }
      
      return prevItems.filter(item => item.model.id !== modelId);
    });
  };

  const clearCart = () => {
    setItems([]);
    toast({
      title: 'Cart cleared',
      description: 'All items have been removed from your cart.'
    });
  };

  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  
  const totalPrice = items.reduce(
    (total, item) => total + (item.model.price * item.quantity), 
    0
  );

  // Create checkout mutation
  const { mutateAsync: checkoutMutation, isPending: isCheckingOut } = useMutation({
    mutationFn: async () => {
      const modelIds = items.map(item => ({
        id: item.model.id,
        quantity: item.quantity
      }));
      
      const response = await apiRequest('POST', '/api/checkout', { items: modelIds });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Checkout failed');
      }
      
      return await response.json();
    },
    onError: (error: Error) => {
      toast({
        title: 'Checkout Failed',
        description: error.message,
        variant: 'destructive',
      });
      return { success: false };
    }
  });

  const checkout = async () => {
    try {
      const result = await checkoutMutation();
      if (result.success) {
        if (result.type === 'stripe' && result.checkoutUrl) {
          return { 
            success: true, 
            checkoutUrl: result.checkoutUrl 
          };
        } else {
          // Handle direct/free purchases that don't need Stripe
          clearCart();
          return { success: true };
        }
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        clearCart,
        totalItems,
        totalPrice,
        checkout,
        isCheckingOut
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}