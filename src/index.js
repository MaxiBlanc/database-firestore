import React from "react";
import ReactDOM from "react-dom";
import "./index.css";
import App from "./App";
import "bootswatch/dist/darkly/bootstrap.min.css";
import { CartProvider } from "./context/CartContext"; // Importa el contexto


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <CartProvider> {/* Envuelve tu aplicación con el proveedor del contexto */}
      <App />
    </CartProvider>
  </React.StrictMode>
);

