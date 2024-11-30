import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";
import { toast } from "react-toastify";
import { deleteProduct } from "../firebase/api";
import { useNavigate } from "react-router-dom";
import "./ProductCard.css";

export function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const [quantity, setQuantity] = useState(1); // Estado para manejar la cantidad

  const onDeleteProduct = async (id) => {
    const password = prompt("Ingrese la contraseña para confirmar la eliminación:");
    if (password === "1015") {
      if (window.confirm("¿Estás seguro de que deseas eliminar este producto?")) {
        await deleteProduct(id);
        toast("Producto eliminado exitosamente", {
          type: "error",
          autoClose: 2000,
        });
        handleRefresh();
      }
    } else {
      alert("Contraseña incorrecta. No se eliminó el producto.");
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
      addToCart(product, quantity); // Pasa el producto y la cantidad a la función addToCart
      setQuantity(1); // Reinicia la cantidad después de agregar
    }
  };

  return (
    <div
      className="card mb-3 card-product"
      key={product.id}
      style={{ width: "18rem" }}
    >
      <div className="card-body">
        <div className="d-flex justify-content-between">
          {/* Botón de Editar */}
          <button
            className="btn btn-warning btn-sm d-flex align-items-center"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/edit/${product.id}`);
            }}
          >
            <i className="material-icons">edit</i>
          </button>

          {/* Botón de Eliminar */}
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
        <div className="d-flex justify-content-center">
          <img
            src={product.img ? product.img : "https://via.placeholder.com/250"}
            alt="Descripción de la imagen"
            className="img-fluid fixed-size-img"
            style={{ maxWidth: "250px", height: "250px" }}
          />
        </div>
        <div className="d-flex justify-content-center">
          <h4>Stock: {product.stock}</h4>
        </div>
        <div className="d-flex justify-content-center">
          <h4>Price: ${product.price}</h4>
        </div>
        <div className="d-flex justify-content-center align-items-center mt-3">
          <input
            type="number"
            className="form-control"
            style={{ width: "80px", marginRight: "10px" }}
            value={quantity}
            onChange={(e) => {
              const value = parseInt(e.target.value, 10);
              if (value >= 0 && value <= product.stock) {
                setQuantity(value);
              }
            }}
            min="0"
            max={product.stock}
          />
          <button
            className="btn btn-primary d-flex align-items-center justify-content-center"
            onClick={(e) => {
              e.stopPropagation(); // Evita que se dispare el evento de navegación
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
