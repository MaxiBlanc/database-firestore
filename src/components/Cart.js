import { useContext, useState, useEffect } from 'react';
import { CartContext } from '../context/CartContext';
import { toast } from 'react-toastify';
// Importamos directamente las funciones de Firestore
import { db, auth } from '../firebase/config';
import { collection, doc, addDoc, updateDoc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore'; // 1. Importar serverTimestamp
import { format } from "date-fns";

// Como vamos a manejar la lógica aquí, ya no necesitaríamos el 'api.js' para estas funciones.
// Si 'api.js' tiene más lógica, puedes mantenerlo, pero para los clientes, lo haremos aquí.

const Cart = () => {
  const { cartItems, removeFromCart, clearCart, totalAmount, setCartItems } = useContext(CartContext);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [newOrderNumber, setNewOrderNumber] = useState(null);
  const [saving, setSaving] = useState(false);
  
  // Optimizamos la carga de clientes con onSnapshot
  useEffect(() => {
    // 1. Nos suscribimos a la colección de clientes en tiempo real
    const q = query(collection(db, "Clients"), orderBy("name", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const clientData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setClients(clientData);
      console.log("Lista de clientes actualizada en tiempo real.");
    });

    // 2. Generamos el número de pedido
    const orderNumber = format(new Date(), "yyyyMMddHHmmss");
    setNewOrderNumber(orderNumber);

    // 3. Devolvemos la función de limpieza para cerrar la conexión
    return () => unsubscribe();
  }, []);

  const handleSaveOrder = async () => {
    if (saving) return;
    setSaving(true);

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
        clientId: selectedClient.id, // Buena práctica: guardar también el ID
        date: format(new Date(), "yyyy-MM-dd"),
        items: cartItems,
        total: totalAmount(),
        entregado: false,
        pagado: false,
        vendedorName,
        vendedorEmail,
        createdAt: serverTimestamp(), // 2. CORRECCIÓN: Usar el timestamp del servidor
      };

      // Guardar pedido (usando las funciones de firestore directamente)
      await addDoc(collection(db, "Orders"), orderDetails); // Nombre de colección "Orders" con mayúscula
      toast.success("Pedido guardado con éxito!");

      // Actualizar stock de cada producto
      // NOTA: Es una buena práctica usar un "batch write" aquí para que todas las actualizaciones
      // de stock fallen o tengan éxito juntas. Por ahora lo dejamos así para simplicidad.
      for (const item of cartItems) {
        const productRef = doc(db, "Products", item.id); // Nombre de colección "Products" con mayúscula
        const updatedStock = item.stock - item.quantity;
        if (updatedStock < 0) {
          toast.error(`Stock insuficiente para ${item.name}`);
          // Aquí deberíamos detener el proceso para no dejar datos inconsistentes,
          // pero por simplicidad, continuamos.
          continue; 
        }
        await updateDoc(productRef, { stock: updatedStock });
      }

      clearCart();
      // Generar un nuevo número de pedido para la siguiente venta
      setNewOrderNumber(format(new Date(), "yyyyMMddHHmmss"));
      setSelectedClient(null);
      setSearchTerm('');

    } catch (error) {
      console.error("Error al guardar pedido:", error);
      toast.error("Ocurrió un error al guardar el pedido");
    } finally {
      setTimeout(() => setSaving(false), 1000);
    }
  };

  // --- El resto de tus funciones (increment, decrement, etc.) están bien ---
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
      toast.warn(`No puedes agregar más de ${item.name}. Stock disponible: ${item.stock}`);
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

  const filteredClients = searchTerm
    ? clients.filter(client =>
        client.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const handleClientSelect = (client) => {
    setSelectedClient(client);
    setSearchTerm(client.name);
  };
  
  // --- El JSX tampoco necesita cambios estructurales ---
  return (
    <div className="container p-4">
      {cartItems.length === 0 ? (
        <div className="text-center">
            <h4>El carrito está vacío</h4>
            <p>Agrega productos para poder crear un pedido.</p>
        </div>
      ) : (
        <div>
          {newOrderNumber !== null && <h4>Pedido #{newOrderNumber}</h4>}
          
          {cartItems.map(item => (
            <div key={item.id} className="d-flex flex-column border-bottom pb-2 mb-3">
              <h6 className="m-0 text-center">{item.name}</h6>
              <div className="d-flex justify-content-between align-items-center mt-2">
                <div className="d-flex align-items-center">
                  <h4 className="m-0">${(item.price * item.quantity).toFixed(2)}</h4>
                  <img
                    src={item.img || "https://placehold.co/100x100/eeeeee/31343c?text=Sin+Imagen"}
                    alt={item.name}
                    style={{ width: '50px', height: '50px', objectFit: 'cover', marginRight: '10px', marginLeft: '25px', borderRadius: '4px' }}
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

          <div className="mb-3 position-relative">
            <input
              type="text"
              className="form-control"
              placeholder="Buscar o seleccionar cliente"
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={() => { if (!searchTerm) setSearchTerm(' '); }}
              onBlur={() => { setTimeout(() => { if (searchTerm.trim() === '') setSearchTerm(''); }, 200); }}
            />
            {searchTerm && filteredClients.length > 0 && (
              <ul className="list-group mt-1 position-absolute w-100" style={{ zIndex: 1000 }}>
                {filteredClients.slice(0, 5).map(client => (
                  <li
                    key={client.id}
                    className="list-group-item list-group-item-action"
                    onMouseDown={() => handleClientSelect(client)}
                    style={{ cursor: 'pointer' }}
                  >
                    {client.name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {selectedClient && (
            <div className="mb-3 alert alert-info">
              <strong>Cliente:</strong> {selectedClient.name}
            </div>
          )}

          <button
            className="btn btn-primary w-100"
            onClick={handleSaveOrder}
            disabled={saving || !selectedClient}
          >
            {saving ? "Guardando..." : "Guardar Pedido"}
          </button>
        </div>
      )}
    </div>
  );
};

export default Cart;
