import React, { createContext, useState, useEffect } from 'react';

// Crea el contexto
export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    // Recuperar los items del localStorage si existen
    const savedCartItems = localStorage.getItem('cartItems');
    return savedCartItems ? JSON.parse(savedCartItems) : [];
  });

  // Función para agregar productos al carrito
  const addToCart = (product) => {
    const existingProduct = cartItems.find(item => item.name === product.name);
    if (existingProduct) {
      // Incrementa la cantidad si el producto ya está en el carrito
      if (existingProduct.quantity < existingProduct.stock) {
        const updatedCart = cartItems.map(item => 
          item.name === product.name 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
        );
        setCartItems(updatedCart);
        localStorage.setItem('cartItems', JSON.stringify(updatedCart)); // Guardar en localStorage
      } else {
        alert(`No se puede agregar más de ${product.name}. Se alcanzó el límite de stock.`);
      }
    } else {
      // Si no existe, agregarlo al carrito
      const newProduct = { ...product, quantity: 1 }; // Establecer cantidad inicial a 1
      const updatedCart = [...cartItems, newProduct];
      setCartItems(updatedCart);
      localStorage.setItem('cartItems', JSON.stringify(updatedCart)); // Guardar en localStorage
    }
  };

  const removeFromCart = (id) => {
    const updatedCart = cartItems.filter(item => item.id !== id);
    setCartItems(updatedCart);
    localStorage.setItem('cartItems', JSON.stringify(updatedCart)); // Guardar en localStorage
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cartItems'); // Limpiar el localStorage
  };

  const totalAmount = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, clearCart, totalAmount, setCartItems }}>
      {children}
    </CartContext.Provider>
  );
};
