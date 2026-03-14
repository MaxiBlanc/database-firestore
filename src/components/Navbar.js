import { Link, useNavigate } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { getAuth, signOut, onAuthStateChanged } from "firebase/auth";
import "./navbar.css";
import imagedg from "../logo.png";

export const Navbar = () => {
  const auth = getAuth();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const ADMIN_EMAIL = process.env.REACT_APP_ADMIN_EMAIL;

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, [auth]);

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const handleMenuItemClick = () => {
    setMenuOpen(false);
  };

  return (
    <nav className="navbar navbar-dark bg-dark navbar-custom p-2 d-flex align-items-center justify-content-between">
      {/* MENÚ A LA IZQUIERDA */}
      {user ? (
        <div style={{ flex: "1" }}>
          <div className="dropdown">
            <button
              onClick={toggleMenu}
              className="btn btn-primary dropdown-toggle"
              type="button"
              aria-expanded={menuOpen}
            >
              Menú
            </button>
            <ul
              className={`dropdown-menu dropdown-menu-start${menuOpen ? " show" : ""}`}
              style={{ minWidth: "180px" }}
            >
              <li>
                <Link to="/orders" className="dropdown-item" onClick={handleMenuItemClick}>
                  <i className="material-icons align-middle me-2">style</i> Pedidos
                </Link>
              </li>
              <li>
                <Link to="/cart" className="dropdown-item" onClick={handleMenuItemClick}>
                  <i className="material-icons align-middle me-2">shopping_cart</i> Carrito
                </Link>
              </li>
              <li>
                <Link to="/add-brand" className="dropdown-item" onClick={handleMenuItemClick}>
                  <i className="material-icons align-middle me-2">branding_watermark</i> Marca
                </Link>
              </li>
              <li>
                <Link to="/add" className="dropdown-item" onClick={handleMenuItemClick}>
                  <i className="material-icons align-middle me-2">add_circle_outline</i> Producto
                </Link>
              </li>
              <li>
                <Link to="/add-client" className="dropdown-item" onClick={handleMenuItemClick}>
                  <i className="material-icons align-middle me-2">person_add</i> Cliente
                </Link>
              </li>
              {user && user.email === ADMIN_EMAIL && (
  <>
              <li>
                <Link to="/orderspage" className="dropdown-item" onClick={handleMenuItemClick}>
                  <i className="material-icons align-middle me-2">access_time</i> Pendientes
                </Link>
              </li>
              <li>
                <Link to="/mas-vendidos" className="dropdown-item" onClick={handleMenuItemClick}>
                  <i className="material-icons align-middle me-2">bar_chart</i> Mas Vendidos
                </Link>
              </li>
              </>)}
              <li><hr className="dropdown-divider" /></li>
              <li>
                <button
                  className="dropdown-item text-danger"
                  onClick={() => {
                    handleMenuItemClick();
                    handleLogout();
                  }}
                >
                  <i className="material-icons align-middle me-2">logout</i> Cerrar sesión
                </button>
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <div style={{ flex: "1" }} />
      )}

      {/* LOGO EN EL CENTRO */}
      <div style={{ flex: "1", display: "flex", justifyContent: "center" }}>
        <Link to="/" className="d-flex align-items-center text-white text-decoration-none">
          <img src={imagedg} alt="logo" style={{ width: "40px", height: "auto" }} />
          <span className="ms-2 fs-4" >ir al Inicio</span> 
        </Link>
      </div>

      {/* LOGIN A LA DERECHA SI NO ESTÁ LOGUEADO */}
      {user ? (
        <div style={{ flex: "1" }} />
      ) : (
        <div style={{ flex: "1", display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
          <Link to="/login" className="btn btn-outline-light">
            Iniciar sesión
          </Link>
          <Link to="/register" className="btn btn-outline-light">
            Registrarse
          </Link>
        </div>
      )}
    </nav>
  );
};
