import { useContext, useState, useEffect } from 'react';
import { CartContext } from '../context/CartContext';
import { toast } from 'react-toastify';
import { saveOrder, updateProduct, getClients } from '../firebase/api';
import { format } from "date-fns";


const Cart = () => {
  const { cartItems, removeFromCart, clearCart, totalAmount, setCartItems } = useContext(CartContext);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [password, setPassword] = useState(''); // Estado para la contraseña

  useEffect(() => {
    const fetchClients = async () => {
      const clientData = await getClients();
      setClients(clientData);
    };
    fetchClients();
  }, []);

  const handleSaveOrder = async () => {
    if (!selectedClient) {
      toast.error("Por favor, selecciona un cliente.");
      return;
    }

    const orderDetails = {
      client: selectedClient.name,
      date: format(new Date(), "yyyy-MM-dd"), // Cambio aquí
      items: cartItems,
      total: totalAmount(),
      entregado: false,
      pagado: false,
    };

    await saveOrder(orderDetails);
    toast.success("Pedido guardado con éxito!");

    for (const item of cartItems) {
      const updatedStock = item.stock - item.quantity;
      await updateProduct(item.id, { stock: updatedStock });
    }

    clearCart();
  };

  const incrementQuantity = (item) => {
    if (item.quantity < item.stock) {
      const updatedCart = cartItems.map(cartItem =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      );
      setCartItems(updatedCart);
      localStorage.setItem('cartItems', JSON.stringify(updatedCart));
    } else {
      alert(`No puedes agregar más de ${item.name}. Stock disponible: ${item.stock}`);
    }
  };

  const decrementQuantity = (item) => {
    if (item.quantity > 1) {
      const updatedCart = cartItems.map(cartItem =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity - 1 }
          : cartItem
      );
      setCartItems(updatedCart);
      localStorage.setItem('cartItems', JSON.stringify(updatedCart));
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleClientSelect = (client) => {
    setSelectedClient(client);
    setSearchTerm(client.name);
  };

  return (
    <div className="container p-4">
      <h2>Carrito</h2>
      {cartItems.length === 0 ? (
        <p>El carrito esta vacio</p>
      ) : (
        <div>
          {cartItems.map(item => (
            <div key={item.id} className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex justify-content-left align-items-center mb-3">
                <img src={item.img ? item.img : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWQx1cD1oLw3I6vLGw9XrTWzE-7pFjo9x7_Q&s"} alt={item.name} style={{ width: '50px' }} />
                <h4>{item.name}</h4>

              </div>
              <div className="d-flex justify-content-between align-items-center mb-3">
              <h4>${item.price * item.quantity}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</h4>
                <button className="btn btn-secondary btn-sm m-2" onClick={() => decrementQuantity(item)}>-</button>
                <h4 className="btn btn-sm m-2 border-1 border-white">{item.quantity}</h4>
                <button className="btn btn-secondary btn-sm m-2" onClick={() => incrementQuantity(item)}>+</button>
                <button className="btn btn-danger d-flex align-items-center justify-content-center" onClick={() => removeFromCart(item.id)}>
                  <i className="material-icons">remove_shopping_cart</i> Eliminar
                </button>
              </div>
            </div>
          ))}
          <h3>Total: ${totalAmount()}</h3>

          {/* Barra de búsqueda y lista de selección de cliente */}
          <div className="mb-3">
            <input
              type="text"
              className="form-control"
              placeholder="Buscar o seleccionar cliente"
              value={searchTerm}
              onChange={handleSearchChange}
            />
            {searchTerm && (
              <ul className="list-group mt-2">
                {filteredClients.map(client => (
                  <li
                    key={client.id}
                    className="list-group-item"
                    onClick={() => handleClientSelect(client)}
                    style={{ cursor: 'pointer' }}
                  >
                    {client.name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Nombre del cliente seleccionado */}
          {selectedClient && (
            <div className="mb-3">
              <strong>Nombre:</strong> {selectedClient.name}
            </div>
          )}

          {/* Campo de contraseña */}
          <div className="mb-3">
            <input
              type="password"
              className="form-control"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Botón de Guardar Pedido */}
          <button 
            className="btn btn-success" 
            onClick={handleSaveOrder} 
            disabled={!selectedClient || password !== "2408"}  // Validación de contraseña y cliente seleccionado
          >
            Guardar Pedido
          </button>
        </div>
      )}
    </div>
  );
};

export default Cart;
