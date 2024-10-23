import { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { toast } from 'react-toastify';
import { saveOrder, updateProduct } from '../firebase/api'; // Asegúrate de que estas funciones estén importadas

const Cart = () => {
  const { cartItems, removeFromCart, clearCart, totalAmount, setCartItems } = useContext(CartContext);

  const handleSaveOrder = async () => {
    const orderName = prompt("Enter order name:"); // Pide el nombre del pedido
    if (!orderName) return;

    const orderDetails = {
      name: orderName,
      date: new Date().toLocaleDateString(),
      items: cartItems,
      total: totalAmount(),
    };

    // Guarda el pedido en Firebase
    await saveOrder(orderDetails); 
    toast.success("Order saved successfully!");

    // Actualiza el stock de cada producto en Firestore
    for (const item of cartItems) {
      const updatedStock = item.stock - item.quantity; // Resta la cantidad vendida
      await updateProduct(item.id, { stock: updatedStock }); // Actualiza el stock en Firebase
    }

    clearCart(); // Limpia el carrito después de guardar el pedido
  };

  const incrementQuantity = (item) => {
    const updatedCart = cartItems.map(cartItem =>
      cartItem.id === item.id && cartItem.quantity < cartItem.stock
        ? { ...cartItem, quantity: cartItem.quantity + 1 }
        : cartItem
    );
    setCartItems(updatedCart);
    localStorage.setItem('cartItems', JSON.stringify(updatedCart)); // Guardar en localStorage
  };

  const decrementQuantity = (item) => {
    const updatedCart = cartItems.map(cartItem =>
      cartItem.id === item.id && cartItem.quantity > 1
        ? { ...cartItem, quantity: cartItem.quantity - 1 }
        : cartItem
    );
    setCartItems(updatedCart);
    localStorage.setItem('cartItems', JSON.stringify(updatedCart)); // Guardar en localStorage
  };

  return (
    <div className="container p-4">
      <h2>Shopping Cart</h2>
      {cartItems.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <div>
          {cartItems.map(item => (
            <div key={item.id} className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex justify-content-left align-items-center mb-3">
                <img src={item.img  ? item.img : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWQx1cD1oLw3I6vLGw9XrTWzE-7pFjo9x7_Q&s"} alt={item.name} style={{ width: '50px' }} />
                <h4>{item.name} </h4>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <button className="btn btn-secondary btn-sm m-2" onClick={() => decrementQuantity(item)}>-</button>
                <h4 className="btn btn-sm m-2 border-1 border-white">{item.quantity}</h4>
                <button className="btn btn-secondary btn-sm m-2" onClick={() => incrementQuantity(item)}>+</button>
                <button className="btn btn-danger d-flex align-items-center justify-content-center" onClick={() => removeFromCart(item.id)}>
                <i className="material-icons">remove_shopping_cart</i>  Remove
          </button>
              </div>
            </div>
          ))}
          <h3>Total: ${totalAmount()}</h3>
          <button className="btn btn-success" onClick={handleSaveOrder}>Save Order</button>
        </div>
      )}
    </div>
  );
};

export default Cart;
