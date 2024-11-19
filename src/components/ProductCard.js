import { useContext } from "react";
import { CartContext } from "../context/CartContext"; // Importa el contexto del carrito
import { toast } from "react-toastify";
import { deleteProduct } from "../firebase/api";
import { useNavigate } from "react-router-dom";
import "./ProductCard.css";

export function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext); // Obtiene la función para agregar al carrito

  const onDeleteProduct = async (id) => {
    const password = prompt("Ingrese la contraseña para confirmar la eliminación:");
    if (password === "2408") { // Verificación de contraseña
      if (window.confirm("¿Estás seguro de que deseas eliminar este producto?")) {
        await deleteProduct(id);
        toast("Producto eliminado exitosamente", {
          type: "error",
          autoClose: 2000,
        });
        handleRefresh(); // Recargar la página después de eliminar
      }
    } else {
      alert("Contraseña incorrecta. No se eliminó el producto.");
    }
  };
  

  const handleRefresh = () => {
    setTimeout(() => {
      window.location.reload(); // Recargar la página después de 2 segundos
    }, 2000);
  };

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      alert(`No hay stock disponible de ${product.name}.`);
    } else {
      addToCart({ ...product, quantity: 1 });
    }
  };

  return (
    <div
      className="card mb-3 card-product"
      key={product.id}
      style={{ width: "18rem" }}
      onClick={() => navigate(`/edit/${product.id}`)}
    >
      <div className="card-body">
        <div className="d-flex justify-content-end">
          <button
            className="btn btn-danger btn-sm d-flex align-items-center"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteProduct(product.id);
              //handleRefresh(); // Corrección aquí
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
            src={product.img ? product.img : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWQx1cD1oLw3I6vLGw9XrTWzE-7pFjo9x7_Q&s"}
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
        <div className="d-flex justify-content-center">
          <button
            className="btn btn-primary d-flex align-items-center justify-content-center"
            onClick={(e) => {
              e.stopPropagation(); // Evita que se dispare el evento de navegación
              handleAddToCart(); // Agregar al carrito
            }}
          >
            <i className="material-icons">add_shopping_cart</i> Agregar al carrito
          </button>
        </div>
      </div>
    </div>
  );
}
