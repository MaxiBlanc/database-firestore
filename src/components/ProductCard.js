import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";
import { toast } from "react-toastify";
import { db } from "../firebase/config"; // Importamos db para la referencia
import { doc, deleteDoc } from "firebase/firestore"; // Importamos deleteDoc
import { useNavigate } from "react-router-dom";
import "./ProductCard.css";

// Asumo que tu archivo api.js tenía algo como esto.
// Lo ponemos aquí para que el componente sea autocontenido.
const deleteProductFromDb = async (id) => {
  await deleteDoc(doc(db, "Products", id)); // Asumo que la colección es "Products"
};

export function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart, cartItems } = useContext(CartContext);
  const [quantity, setQuantity] = useState(1);
  const [isDeleting, setIsDeleting] = useState(false); // Estado para deshabilitar el botón

  const isInCart = cartItems.some((item) => item.id === product.id);

  const onDeleteProduct = async (id) => {
    // Usamos un modal de confirmación no bloqueante o el confirm de window si lo prefieres
    if (window.confirm("¿Estás seguro de que deseas eliminar este producto?")) {
      setIsDeleting(true);
      try {
        await deleteProductFromDb(id);
        toast.success("Producto eliminado exitosamente");
        // YA NO RECARGAMOS LA PÁGINA.
        // Si el componente padre usa onSnapshot, el producto desaparecerá solo.
      } catch (error) {
        toast.error("Error al eliminar el producto.");
        console.error("Error deleting product:", error);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handleAddToCart = () => {
    if (quantity < 1) {
      toast.warn("La cantidad debe ser al menos 1.");
    } else if (quantity > product.stock) {
      toast.warn(`No puedes agregar más de ${product.stock} unidades de ${product.name}.`);
    } else {
      addToCart(product, quantity);
      toast.info(`${quantity} x ${product.name} agregado(s) al carrito.`);
      setQuantity(1);
    }
  };

  const increaseQty = () => {
    if (quantity < product.stock) setQuantity(quantity + 1);
  };

  const decreaseQty = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  // El resto del JSX es prácticamente el mismo, solo ajustamos el botón de eliminar.
  return (
    <div className="card mb-3 card-product" style={{ width: "18rem" }}>
      <div className="card-body">
        <div className="d-flex justify-content-between">
          <button
            className="btn btn-warning btn-sm d-flex align-items-center"
            onClick={() => navigate(`/edit/${product.id}`)}
          >
            <i className="material-icons">edit</i>
          </button>

          <button
            className="btn btn-danger btn-sm d-flex align-items-center"
            onClick={() => onDeleteProduct(product.id)}
            disabled={isDeleting} // Deshabilitamos mientras se borra
          >
            {isDeleting ? <span className="spinner-border spinner-border-sm"></span> : <i className="material-icons">close</i>}
          </button>
        </div>

        <div className="text-center mt-2">
          <h5>{product.name}</h5>
        </div>

        <div className="product-img-container my-2">
          <img
            src={product.img || "https://placehold.co/300x300/eeeeee/31343c?text=Sin+Imagen"}
            alt={product.name}
          />
        </div>

        <div className="d-flex justify-content-around">
          <h6>Stock: {product.stock}</h6>
          <h6>Precio: ${product.price}</h6>
        </div>

        <div className="d-flex justify-content-center align-items-center mt-3">
          <button className="btn btn-secondary" onClick={decreaseQty}>-</button>
          <input
            type="number"
            className="form-control mx-2 text-center"
            style={{ width: "60px" }}
            value={quantity}
            onChange={(e) => {
              const num = parseInt(e.target.value, 10);
              if (num >= 1 && num <= product.stock) setQuantity(num);
              else if (e.target.value === "") setQuantity(1);
            }}
            min="1"
            max={product.stock}
          />
          <button className="btn btn-secondary" onClick={increaseQty}>+</button>
        </div>

        <div className="d-flex justify-content-center align-items-center mt-2">
          <button
            className={`btn ${isInCart ? "btn-success" : "btn-primary"} d-flex align-items-center justify-content-center w-100`}
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            <i className="material-icons me-2">add_shopping_cart</i> 
            {product.stock === 0 ? 'Sin Stock' : (isInCart ? 'En Carrito' : 'Agregar')}
          </button>
        </div>
      </div>
    </div>
  );
}