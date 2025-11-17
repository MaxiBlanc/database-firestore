import { useContext, useState, useEffect } from 'react';
import { CartContext } from '../context/CartContext';
import { toast } from 'react-toastify';
// Importamos directamente las funciones de Firestore
import { db, auth } from '../firebase/config';
import { collection, doc, onSnapshot, query, orderBy, serverTimestamp, writeBatch, getDoc } from 'firebase/firestore';
import { format } from "date-fns";

// La definición del componente que faltaba
const Cart = () => {
  const { cartItems, removeFromCart, clearCart, totalAmount, setCartItems } = useContext(CartContext);
  const [clients, setClients] = useState([]);
  const [clientsLoading, setClientsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [newOrderNumber, setNewOrderNumber] = useState(null);
  const [saving, setSaving] = useState(false);
  
  useEffect(() => {
    setClientsLoading(true);
    const q = query(collection(db, "Clients"), orderBy("name", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const clientData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setClients(clientData);
      setClientsLoading(false);
    }, (error) => {
        console.error("Error al cargar clientes:", error);
        setClientsLoading(false);
    });

    const orderNumber = format(new Date(), "yyyyMMddHHmmss");
    setNewOrderNumber(orderNumber);

    return () => unsubscribe();
  }, []);

  const handleSaveOrder = async () => {
    // ... (código de handleSaveOrder sin cambios)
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
      const productChecks = await Promise.all(
        cartItems.map(item => getDoc(doc(db, "Products", item.id)))
      );
      for (const productDoc of productChecks) {
        const productData = productDoc.data();
        const cartItem = cartItems.find(item => item.id === productDoc.id);
        if (productData.stock < cartItem.quantity) {
          toast.error(`Stock insuficiente para ${productData.name}. Solo quedan ${productData.stock}.`);
          setSaving(false);
          return;
        }
      }
      const batch = writeBatch(db);
      const newOrderRef = doc(collection(db, "Orders"));
      const vendedorName = currentUser.displayName || "Desconocido";
      const vendedorEmail = currentUser.email || "Desconocido";
      const orderDetails = {
        number: newOrderNumber,
        client: selectedClient.name,
        clientId: selectedClient.id,
        date: format(new Date(), "yyyy-MM-dd"),
        items: cartItems,
        total: totalAmount(),
        entregado: false,
        pagado: false,
        vendedorName,
        vendedorEmail,
        createdAt: serverTimestamp(),
      };
      batch.set(newOrderRef, orderDetails);
      for (const item of cartItems) {
        const productRef = doc(db, "Products", item.id);
        const currentStock = productChecks.find(p => p.id === item.id).data().stock;
        const newStock = currentStock - item.quantity;
        batch.update(productRef, { stock: newStock });
      }
      await batch.commit();
      toast.success("Pedido guardado con éxito!");
      clearCart();
      setNewOrderNumber(format(new Date(), "yyyyMMddHHmmss"));
      setSelectedClient(null);
      setSearchTerm('');
    } catch (error) {
      console.error("Error al guardar pedido:", error);
      toast.error("Ocurrió un error al guardar el pedido.");
    } finally {
      setSaving(false);
    }
  };

  const incrementQuantity = (item) => {
    // ... (código de incrementQuantity sin cambios)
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
    // ... (código de decrementQuantity sin cambios)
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

  // --- CORRECCIÓN 2: FILTRO MÁS SEGURO ---
  // Añadimos '?' (optional chaining) por si algún cliente no tiene nombre.
  const filteredClients = searchTerm
    ? clients.filter(client =>
        client.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const handleClientSelect = (client) => {
    setSelectedClient(client);
    setSearchTerm('');
  };
  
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
            // ... (código del map de items sin cambios)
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
             {/* --- CORRECCIÓN 1: INPUT SIMPLIFICADO --- */}
            <input
              type="text"
              className="form-control"
              placeholder={clientsLoading ? "Cargando clientes..." : "Buscar o seleccionar cliente"}
              value={searchTerm}
              onChange={handleSearchChange}
              // onFocus y onBlur eliminados para mayor estabilidad
              disabled={clientsLoading} 
            />
            {/* Si searchTerm no está vacío, mostramos la lista */}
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