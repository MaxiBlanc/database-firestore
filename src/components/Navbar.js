import { Link } from "react-router-dom";
import React, { useContext } from "react";
import { CartContext } from "../context/CartContext"; // Asegúrate de tener un contexto para el carrito
import "./navbar.css";
import imagedg from "../logo.png";

const Cart = () => {
  const { cartItems } = useContext(CartContext);
  const totalItems = cartItems.length; //   cart.Itemsreduce((total, item) => total + item.quantity, 0)//para contar todos los del carrito

  return (
      <Link className="d-flex align-items-center position-relative btn btn-primary shadow-none justify-content-center" to="/cart" style={{ width: "180px", height: "50px" }}>
        <i className="material-icons">shopping_cart</i>
        {totalItems > 0 && <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">{totalItems}</span>}
        Carrito
      </Link>
  );
};

const Orders = () => {
  return (
      <Link className="d-flex align-items-center btn btn-primary shadow-none justify-content-center" to="/orders" style={{ width: "180px", height: "50px" }}>
        <i className="material-icons">style</i>
        Pedidos
      </Link>
  );
};

export const Navbar = () => {
  return (
    <nav className="navbar navbar-dark bg-dark navbar-custom">
      <div className="container d-flex flex-column align-items-center">
        <Link className="navbar-brand d-flex align-items-center justify-content-center" to="/">
        <img src={imagedg} className="img-fluid" style={{ width: "10%", height: "auto" }} alt="" />
        </Link>

        {/* Botones de la primera fila */}
        <div className="row w-100 justify-content-between mt-3 align-items-center">
        <div className="col-6 d-flex justify-content-evenly">
            <Orders />
          </div>
          <div className="col-6 d-flex justify-content-evenly">
          <Cart />
          </div>
        </div>
          
        {/* Botones de la primera fila */}
        <div className="col-6 d-flex justify-content-evenly mt-4  mb-2">
          <Link className="d-flex align-items-center btn btn-primary shadow-none justify-content-center" to="orderspage" style={{ width: "180px", height: "50px" }}>
          <i className="material-icons">access_time</i> Pendientes
            </Link>
          </div>
        <div className="row w-100 justify-content-between mt-3 align-items-center">
          <div className="col-6 d-flex justify-content-evenly">
          <Link className="d-flex align-items-center btn btn-primary shadow-none justify-content-center" to="add" style={{ width: "180px", height: "50px" }}>
          <i className="material-icons">add_circle_outline</i> Producto
            </Link>
          </div>
          <div className="col-6 d-flex justify-content-evenly">
            <Link className="d-flex align-items-center btn btn-primary shadow-none justify-content-center" to="add-client" style={{ width: "180px", height: "50px" }}>
            <i className="material-icons">person_add</i> Cliente
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};
