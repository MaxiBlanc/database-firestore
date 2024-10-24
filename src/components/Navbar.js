import { Link } from "react-router-dom";
import { SiFirebase } from "react-icons/si";
import React, { useContext } from "react";
import { CartContext } from "../context/CartContext"; // Asegúrate de tener un contexto para el carrito
import "./navbar.css";

const Cart = () => {
  const { cartItems } = useContext(CartContext);
  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="cart-icon">
      <Link className="d-flex align-items-center btn btn-primary shadow-none" to="/cart">
        <i className="material-icons">shopping_cart</i>
        {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
        Carrito
      </Link>
    </div>
  );
};

const Orders = () => {
  return (
    <div className="cart-icon">
      <Link className="d-flex align-items-center btn btn-primary shadow-none" to="/orders">
        <i className="material-icons">style</i>
        Pedidos
      </Link>
    </div>
  );
};

export const Navbar = ({ onFilterChange }) => {
  const handleActionChange = (e) => {
    const action = e.target.value;
    if (action) {
      // Redirigir a la página correspondiente
      window.location.href = action;
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand d-flex" to="/">
          <SiFirebase size="1.5rem" className="me-2" />
          NamePagina
        </Link>
        <div className="dropdown">
          <select
            name="actions"
            className="form-select mb-3 text-bg-primary bg-opacity-75"
            onChange={handleActionChange}
          >
            <option value="">Seleccionar Acción</option>
            <option value="/add">Agregar Producto</option>
            <option value="/add-client">Agregar Cliente</option>
            <option value="orders">Pedidos</option>
          </select>
        </div>
        <div className="cart-icon">
          <li className="nav-item">
            <Link
              className="d-flex align-items-center btn btn-primary shadow-none"
              to="add"
              > 
              <i className="material-icons">add_circle_outline</i> 
              Agregar Producto
            </Link>
          </li>
              </div>
        <Cart />
        <Orders />
      </div>
    </nav>
  );
};
