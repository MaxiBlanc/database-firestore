import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";
import { toast } from "react-toastify";
import { deleteProduct } from "../firebase/api";
import { useNavigate } from "react-router-dom";
import "./ProductCard.css";

export function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart, cartItems } = useContext(CartContext);
  const [quantity, setQuantity] = useState(1);

  const isInCart = cartItems.some((item) => item.id === product.id);

  const onDeleteProduct = async (id) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar este producto?")) {
      await deleteProduct(id);
      toast("Producto eliminado exitosamente", {
        type: "success",
        autoClose: 2000,
      });
      handleRefresh();
    }
  };

  const handleRefresh = () => {
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  };

  const handleAddToCart = () => {
    if (quantity < 1) {
      alert("La cantidad debe ser al menos 1.");
    } else if (quantity > product.stock) {
      alert(`No puedes agregar más de ${product.stock} unidades de ${product.name}.`);
    } else {
      addToCart(product, quantity);
      setQuantity(1);
    }
  };

  const increaseQty = () => {
    if (quantity < product.stock) setQuantity(quantity + 1);
  };

  const decreaseQty = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  return (
    <div className="card mb-3 card-product" style={{ width: "18rem" }}>
      <div className="card-body">
        <div className="d-flex justify-content-between">
          <button
            className="btn btn-warning btn-sm d-flex align-items-center"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/edit/${product.id}`);
            }}
          >
            <i className="material-icons">edit</i>
          </button>

          <button
            className="btn btn-danger btn-sm d-flex align-items-center"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteProduct(product.id);
            }}
          >
            <i className="material-icons">close</i>
          </button>
        </div>

        <div className="d-flex justify-content-center text-center">
          <h4>{product.name}</h4>
        </div>

        <div className="product-img-container">
          <img
            src={product.img ? product.img : "https://via.placeholder.com/300"}
            alt={product.name}
          />
        </div>

        <div className="d-flex justify-content-center">
          <h4>Stock: {product.stock}</h4>
        </div>
        <div className="d-flex justify-content-center">
          <h4>Price: ${product.price}</h4>
        </div>

        <div className="d-flex justify-content-center align-items-center mt-3">
          <button className="btn btn-secondary" onClick={decreaseQty}>-</button>
          <input
            type="number"
            className="form-control mx-2 text-center"
            style={{ width: "60px" }}
            value={quantity}
            onChange={(e) => {
              const value = e.target.value;
              if (value === "") {
                setQuantity("");
                return;
              }
              const num = parseInt(value, 10);
              if (!isNaN(num) && num >= 1 && num <= product.stock) {
                setQuantity(num);
              }
            }}
            min="1"
            max={product.stock}
          />
          <button className="btn btn-secondary" onClick={increaseQty}>+</button>
        </div>

        <div className="d-flex justify-content-center align-items-center mt-2">
          <button
            className={`btn ${isInCart ? "btn-success" : "btn-primary"} d-flex align-items-center justify-content-center`}
            onClick={(e) => {
              e.stopPropagation();
              handleAddToCart();
            }}
          >
            <i className="material-icons">add_shopping_cart</i> Agregar
          </button>
        </div>
      </div>
    </div>
  );
}
