import React, { createContext, useState } from 'react';
import { useContext } from "react";

// Crea el contexto
export const CartContext = createContext();

export const useCart = () => {
  return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const savedCartItems = localStorage.getItem('cartItems');
    return savedCartItems ? JSON.parse(savedCartItems) : [];
  });

  // Función para agregar productos al carrito
  const addToCart = (product, cantidad) => {
    const existingProduct = cartItems.find(item => item.name === product.name);
  
    if (existingProduct) {
      alert(`${product.name} ya está en el carrito.`);
      return;
    }
  
    if (product.stock < cantidad) {
      alert(`No hay suficiente stock de ${product.name}. Solo hay ${product.stock} unidades disponibles.`);
      return;
    }
  
    const newProduct = { ...product, quantity: cantidad }; // Usa la cantidad que se pasa como parámetro
    const updatedCart = [...cartItems, newProduct];
    setCartItems(updatedCart);
    localStorage.setItem('cartItems', JSON.stringify(updatedCart));
  };
///////////////////////////////////////////////////////////////
  const removeFromCart = (id) => {
    const updatedCart = cartItems.filter(item => item.id !== id);
    setCartItems(updatedCart);
    localStorage.setItem('cartItems', JSON.stringify(updatedCart));
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cartItems');
  };

  const totalAmount = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };
  

  return (
    <CartContext.Provider value={{ cartItems, setCartItems, addToCart, removeFromCart, clearCart, totalAmount }}>
      {children}
    </CartContext.Provider>
  );
};
