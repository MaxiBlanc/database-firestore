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
      <Link className="d-flex align-items-center btn btn-primary shadow-none justify-content-center" to="/cart" style={{ width: "180px", height: "50px" }}>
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
      <Link className="d-flex align-items-center btn btn-primary shadow-none justify-content-center" to="/orders" style={{ width: "180px", height: "50px" }}>
        <i className="material-icons">style</i>
        Pedidos
      </Link>
    </div>
  );
};

export const Navbar = () => {
  return (
    <nav className="navbar navbar-dark bg-dark navbar-custom">
      <div className="container d-flex flex-column align-items-center">
        <Link className="navbar-brand d-flex align-items-center justify-content-center" to="/">
          <SiFirebase size="2rem" className="me-2" />
          NamePagina
        </Link>

        {/* Botones de la primera fila */}
        <div className="row w-100 justify-content-between mt-3 align-items-center">
          <div className="col-6 d-flex justify-content-start">
            <Link className="d-flex align-items-center btn btn-primary shadow-none justify-content-center" to="add-client" style={{ width: "180px", height: "50px" }}>
            <i className="material-icons">person_add</i> Cliente
            </Link>
          </div>
          <div className="col-6 d-flex justify-content-end">
          <Cart />
          </div>
        </div>

        {/* Botones de la segunda fila */}
        <div className="row w-100 justify-content-between mt-3 align-items-center" >
          <div className="col-6 d-flex justify-content-start">
          <Link className="d-flex align-items-center btn btn-primary shadow-none justify-content-center" to="add" style={{ width: "180px", height: "50px" }}>
          <i className="material-icons">add_circle_outline</i> Producto
            </Link>
          </div>
          <div className="col-6 text-center d-flex justify-content-end">
            <Orders />
          </div>
        </div>
      </div>
    </nav>
  );
};
