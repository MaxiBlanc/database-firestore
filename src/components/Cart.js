import { useContext, useState, useEffect } from 'react';
import { CartContext } from '../context/CartContext';
import { toast } from 'react-toastify';
import { saveOrder, updateProduct, getClients } from '../firebase/api';
import { format } from "date-fns";
import { auth } from '../firebase/config'; // <-- agregué esta línea

const Cart = () => {
  const { cartItems, removeFromCart, clearCart, totalAmount, setCartItems } = useContext(CartContext);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [newOrderNumber, setNewOrderNumber] = useState(null);
  const [saving, setSaving] = useState(false);
  

  useEffect(() => {
    const fetchClients = async () => {
      const clientData = await getClients();
      setClients(clientData);
    };
    fetchClients();

    const orderNumber = format(new Date(), "yyyyMMddHHmmss");
    setNewOrderNumber(orderNumber);
  }, []);

  const handleSaveOrder = async () => {
    if (saving) return; // Evita doble click
    setSaving(true);

    // Validación de cliente
    if (!selectedClient) {
      toast.error("Por favor, selecciona un cliente.");
      setSaving(false);
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      toast.error("No hay usuario logueado.");
      setSaving(false);
      return;
    }

    try {
      const vendedorName = currentUser.displayName || "Desconocido";
      const vendedorEmail = currentUser.email || "Desconocido";

      const orderDetails = {
        number: newOrderNumber,
        client: selectedClient.name,
        date: format(new Date(), "yyyy-MM-dd"),
        items: cartItems,
        total: totalAmount(),
        entregado: false,
        pagado: false,
        vendedorName,
        vendedorEmail,
      };

      // Guardar pedido
      await saveOrder(orderDetails);
      toast.success("Pedido guardado con éxito!");

      // Actualizar stock de cada producto
      for (const item of cartItems) {
        const updatedStock = item.stock - item.quantity;
        if (updatedStock < 0) {
          toast.error(`Stock insuficiente para ${item.name}`);
          continue;
        }
        await updateProduct(item.id, { stock: updatedStock });
      }

      // Limpiar carrito
      clearCart();
    } catch (error) {
      console.error("Error al guardar pedido:", error);
      toast.error("Ocurrió un error al guardar el pedido");
    } finally {
      setTimeout(() => setSaving(false), 1000);
    }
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
      {cartItems.length === 0 ? (
        <p>El carrito está vacío</p>
      ) : (
        <div>
          {newOrderNumber !== null ? (
            <h4>Pedido #{newOrderNumber}</h4>
          ) : (
            <p>Cargando número de pedido...</p>
          )}
          {cartItems.map(item => (
            <div key={item.id} className="d-flex flex-column border-bottom pb-2 mb-3">
              <h6 className="m-0 text-center">{item.name}</h6>
              <div className="d-flex justify-content-between align-items-center mt-2">
                <div className="d-flex align-items-center">
                  <h4 className="m-0">${item.price * item.quantity}</h4>
                  <img
                    src={item.img || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWQx1cD1oLw3I6vLGw9XrTWzE-7pFjo9x7_Q&s"}
                    alt={item.name}
                    style={{ width: '50px', marginRight: '10px', marginLeft: '25px' }}
                  />
                </div>
                <div className="d-flex align-items-center">
                  <button
                    className="btn btn-secondary btn-sm mx-2"
                    onClick={() => decrementQuantity(item)}
                  >
                    -
                  </button>
                  <h4 className="m-0">{item.quantity}</h4>
                  <button
                    className="btn btn-secondary btn-sm mx-2"
                    onClick={() => incrementQuantity(item)}
                  >
                    +
                  </button>
                </div>
                <button
                  className="btn btn-danger d-flex align-items-center justify-content-center"
                  onClick={() => removeFromCart(item.id)}
                >
                  <i className="material-icons">remove_shopping_cart</i>
                </button>
              </div>
            </div>
          ))}
          <h3>Total: ${totalAmount()}</h3>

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

          {selectedClient && (
            <div className="mb-3">
              <strong>Cliente:</strong> {selectedClient.name}
            </div>
          )}


          <button
      className="btn btn-primary"
      onClick={handleSaveOrder}
      disabled={saving} // Solo bloquea mientras se guarda
    >
      {saving ? "Guardando..." : "Guardar Pedido"}
    </button>
        </div>
      )}
    </div>
  );
};

export default Cart;
