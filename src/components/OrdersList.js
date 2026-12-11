import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import { format } from "date-fns";
import { db, auth } from "../firebase/config";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  runTransaction,
  updateDoc,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useCart } from "../context/CartContext";
import imagedg from "../logo.jpg";

const OrdersList = () => {
  const ADMIN_EMAIL = process.env.REACT_APP_ADMIN_EMAIL;

  // --- ESTADOS ---
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true); // Para la carga de pedidos
  const [userEmail, setUserEmail] = useState(null);
  
  // Estados para filtros
  const [allClients, setAllClients] = useState([]);
  const [clientsLoading, setClientsLoading] = useState(true); // <-- 1. ESTADO DE CARGA AÑADIDO
  const [clientSearchTerm, setClientSearchTerm] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [deliveryFilter, setDeliveryFilter] = useState("all");
  const [vendedorFiltro, setVendedorFiltro] = useState("");
  
  // Estados para la UI
  const [totalRecaudado, setTotalRecaudado] = useState(0);
  const [vendedores, setVendedores] = useState([]);
  const [deletingOrderIds, setDeletingOrderIds] = useState([]);
  const [editingOrderIds, setEditingOrderIds] = useState([]);

  const { clearCart, setCartItems } = useCart();

  // --- EFECTOS ---

  useEffect(() => {
    const authUnsubscribe = onAuthStateChanged(auth, (user) => {
      setUserEmail(user ? user.email : null);
    });
    return () => authUnsubscribe();
  }, []);

  // 2. USEEFFECT DE CLIENTES ACTUALIZADO
  useEffect(() => {
    setClientsLoading(true); // <-- Empezamos a cargar
    const clientsQuery = query(collection(db, "Clients"), orderBy("name", "asc"));
    const unsubscribe = onSnapshot(clientsQuery, (snapshot) => {
        const clientsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAllClients(clientsList);
        setClientsLoading(false); // <-- Terminamos de cargar
    }, (error) => {
        console.error("Error al cargar clientes:", error);
        setClientsLoading(false); // <-- Terminamos de cargar si hay error
    });
    return () => unsubscribe();
  }, []);

  // Lista de vendedores para el filtro del administrador. Se calcula sobre
  // todos los pedidos (no sobre los filtrados), así el desplegable no se
  // achica al elegir un vendedor.
  useEffect(() => {
    if (userEmail !== ADMIN_EMAIL) return;
    const unsubscribe = onSnapshot(collection(db, "Orders"), (snapshot) => {
      const names = snapshot.docs.map(d => d.data().vendedorName).filter(Boolean);
      setVendedores([...new Set(names)].sort());
    });
    return () => unsubscribe();
  }, [userEmail, ADMIN_EMAIL]);

  // Efecto principal para obtener los pedidos filtrados
  useEffect(() => {
    if (!userEmail) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    
    // Solo filtros de igualdad en Firestore: así no hace falta crear índices
    // compuestos. El rango de fechas y el orden se aplican en el navegador.
    let q = query(collection(db, "Orders"));

    // Aplicar filtros a la consulta de Firestore
    if (userEmail !== ADMIN_EMAIL) {
      q = query(q, where("vendedorEmail", "==", userEmail));
    } else if (vendedorFiltro) {
      q = query(q, where("vendedorName", "==", vendedorFiltro));
    }
    
    if (selectedClient) {
      q = query(q, where("client", "==", selectedClient));
    }
    
    if (paymentFilter !== 'all') {
        const isPaid = paymentFilter === 'paid' ? true : (paymentFilter === 'half' ? 'half' : false);
        q = query(q, where('pagado', '==', isPaid));
    }
    if (deliveryFilter !== 'all') {
        const isDelivered = deliveryFilter === 'delivered';
        q = query(q, where('entregado', '==', isDelivered));
    }
    

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(order => (!startDate || order.date >= startDate) && (!endDate || order.date <= endDate))
        .sort((a, b) =>
          (b.date || "").localeCompare(a.date || "") ||
          String(b.number || "").localeCompare(String(a.number || ""))
        );
      setOrders(ordersData);

      const total = ordersData.reduce((sum, order) => {
        if (order.pagado === true) return sum + order.total;
        if (order.pagado === "half") return sum + order.total / 2;
        return sum;
      }, 0);
      setTotalRecaudado(total);

      setLoading(false);
    }, (error) => {
      console.error("Error al suscribirse a los pedidos:", error);
      toast.error("No se pudieron cargar los pedidos.");
      setLoading(false);
    });
    
    return () => unsubscribe();

  }, [userEmail, selectedClient, startDate, endDate, paymentFilter, deliveryFilter, vendedorFiltro, ADMIN_EMAIL]);

  // --- MANEJADORES DE EVENTOS ---
  
  // 3. FILTRO MÁS SEGURO
  const filteredClients = clientSearchTerm
    ? allClients.filter(client =>
        client.name?.toLowerCase().includes(clientSearchTerm.toLowerCase())
      )
    : [];

  const handleClientSelect = (client) => {
    setSelectedClient(client.name);
    setClientSearchTerm(""); // Limpia el buscador al seleccionar
  };

  const resetFilters = () => {
    setSelectedClient("");
    setClientSearchTerm(""); // Limpia el buscador de cliente
    setStartDate("");
    setEndDate("");
    setPaymentFilter("all");
    setDeliveryFilter("all");
    if (userEmail === ADMIN_EMAIL) {
      setVendedorFiltro("");
    }
  };

  const handleDeleteOrder = async (orderId, items) => {
    // ... (código sin cambios)
    if (deletingOrderIds.includes(orderId)) return;
    setDeletingOrderIds(prev => [...prev, orderId]);
    try {
      // Transacción: devuelve el stock y borra el pedido de forma atómica.
      await runTransaction(db, async (transaction) => {
        const refs = items.map(item => doc(db, "Products", item.id));
        const snaps = await Promise.all(refs.map(ref => transaction.get(ref)));
        snaps.forEach((snap, i) => {
          if (snap.exists()) {
            transaction.update(refs[i], { stock: (snap.data().stock || 0) + items[i].quantity });
          }
        });
        transaction.delete(doc(db, "Orders", orderId));
      });
      toast.success("Pedido eliminado y stock actualizado.");
    } catch (error) {
      console.error("Error al eliminar el pedido:", error);
      toast.error("Hubo un error al eliminar el pedido.");
    } finally {
      setDeletingOrderIds(prev => prev.filter(id => id !== orderId));
    }
  };

  const updateOrderStatusHandler = async (orderId, field, value) => {
    // ... (código sin cambios)
    try {
        const orderRef = doc(db, "Orders", orderId);
        await updateDoc(orderRef, { [field]: value });
        toast.success("Estado del pedido actualizado.");
    } catch (error) {
        console.error("Error al actualizar estado:", error);
        toast.error("No se pudo actualizar el estado.");
    }
  };
  
  const handleEditOrder = async (order) => {
    // ... (código sin cambios)
    if (editingOrderIds.includes(order.id)) return;
    setEditingOrderIds((prev) => [...prev, order.id]);
    try {
      if (!order || !order.items?.length) {
        toast.error("El pedido no tiene productos.");
        return;
      }
      clearCart();
      const newCart = order.items.map((item) => ({
        id: item.id, name: item.name, img: item.img || item.imgUrl || "",
        price: item.price, stock: item.stock ?? 0, quantity: item.quantity,
        brand: item.brand || "",
      }));
      setCartItems(newCart);
      localStorage.setItem("cartItems", JSON.stringify(newCart));
      await handleDeleteOrder(order.id, order.items);
      toast.success("Pedido cargado en carrito para edición.");
    } catch (error) {
      console.error("Error al editar pedido:", error);
      toast.error("No se pudo editar el pedido.");
    } finally {
      setEditingOrderIds((prev) => prev.filter((id) => id !== order.id));
    }
  };
  
  const generatePDF = (order) => {
    // ... (código sin cambios)
    try {
      const docPDF = new jsPDF("p", "mm", "a4");
      const margin = 10;
      let y = 25;

      const addHeader = () => {
        try { docPDF.addImage(imagedg, "JPEG", margin, 10, 25, 20); } 
        catch (e) { console.warn("No se pudo cargar el logo:", e); }
        docPDF.setFontSize(10);
        docPDF.text(`Fecha: ${format(new Date(order.date + 'T00:00:00'), "dd/MM/yyyy")}`, 160, 15);
        // Colocar el contenido del header debajo de la imagen para evitar solapamientos
        y = 40;
        docPDF.setFontSize(12);
        docPDF.text(`Cliente: ${order.client}`, margin, y);
        // Mover el numero de pedido un poco a la izquierda para que no se corte
        docPDF.text(`Pedido Nº: ${order.number || order.id}`, 140, y);
        y += 5;
        docPDF.setLineWidth(0.3);
        docPDF.line(margin, y, 200, y);
        y += 8;
        docPDF.setFontSize(11);
        docPDF.text("Cant.", margin, y);
        docPDF.text("Producto", margin + 20, y);
        docPDF.text("P. Unit.", 135, y);
        docPDF.text("Subtotal", 170, y);
        y += 2;
        docPDF.line(margin, y, 200, y);
        y += 8;
        docPDF.setFontSize(10);
      };

      // Primero dibujamos el header
      addHeader();

      const maxY = 275; // límite antes de añadir nueva página

      (order.items || []).forEach((item) => {
        const price = Number(item.price) || 0;
        const subtotal = (price * (item.quantity || 0)).toFixed(2);

        // Si estamos cerca del final de la página, añadimos una nueva y repetimos el header
        if (y > maxY) {
          docPDF.addPage();
          y = 25;
          addHeader();
        }

        const name = item.name || "";
        const productName = name.length > 35 ? name.substring(0, 35) + "..." : name;
        docPDF.text(String(item.quantity || 0), margin, y);
        docPDF.text(productName, margin + 20, y);
        docPDF.text(`$${price.toFixed(2)}`, 135, y);
        docPDF.text(`$${subtotal}`, 170, y);
        y += 7;
      });

      y += 3;
      if (y > maxY) {
        docPDF.addPage();
        y = 25;
        addHeader();
      }
      docPDF.line(margin, y, 200, y);
      y += 8;
      docPDF.setFontSize(12);
      docPDF.text(`TOTAL: $${Number(order.total || 0).toFixed(2)}`, 150, y);
      const safeClientName = (order.client || "cliente").replace(/[^\w\s]/gi, "_").replace(/\s+/g, "_");
      docPDF.save(`pedido_${safeClientName}_${order.date}.pdf`);
    } catch (error) { console.error("Error al generar PDF:", error); toast.error("No se pudo generar el PDF.");}
  };

  return (
    <div className="container p-4">
      <h2 className="text-center mb-4">Pedidos Guardados</h2>
      
      {/* --- 4. INPUT DE BUSQUEDA ACTUALIZADO --- */}
      <div className="mb-3 position-relative">
        <label>Buscar cliente:</label>
        <input
          type="text"
          className="form-control"
          placeholder={clientsLoading ? "Cargando clientes..." : "Escribe para buscar un cliente..."}
          value={clientSearchTerm}
          onChange={(e) => setClientSearchTerm(e.target.value)}
          disabled={clientsLoading} // <-- Deshabilitado mientras carga
        />
        {/* Simplificamos: solo mostramos la lista si hay un término de búsqueda */}
        {clientSearchTerm && filteredClients.length > 0 && (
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
        <div className="mb-3 alert alert-info d-flex justify-content-between align-items-center">
          <span><strong>Filtrando por:</strong> {selectedClient}</span>
          <button className="btn-close" onClick={() => setSelectedClient("")}></button>
        </div>
      )}
      {/* --- FIN DEL BLOQUE --- */}

      <div className="row">
        <div className="col-12 col-md-3 mb-3">
          <label>Fecha desde:</label>
          <input type="date" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div className="col-12 col-md-3 mb-3">
            <label>Fecha hasta:</label>
            <input type="date" className="form-control" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
        <div className="col-12 col-md-3 mb-3">
            <label>Entrega:</label>
            <select className="form-control" value={deliveryFilter} onChange={(e) => setDeliveryFilter(e.target.value)}>
                <option value="all">Todos</option>
                <option value="delivered">Entregado</option>
                <option value="pending">Pendiente</option>
            </select>
        </div>
        <div className="col-12 col-md-3 mb-3">
            <label>Cobro:</label>
            <select className="form-control" value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)}>
                <option value="all">Todos</option>
                <option value="paid">Cobrado</option>
                <option value="pending">Pendiente</option>
                <option value="half">50%</option>
            </select>
        </div>
      </div>
      {userEmail === ADMIN_EMAIL && (
        <div className="mb-3">
          <label>Filtrar por vendedor:</label>
          <select className="form-control" value={vendedorFiltro} onChange={(e) => setVendedorFiltro(e.target.value)}>
            <option value="">Todos</option>
            {vendedores.map((v, i) => <option key={i} value={v}>{v}</option>)}
          </select>
        </div>
      )}
      <div className="mb-3">
          <button className="btn btn-secondary" onClick={resetFilters}>Limpiar Filtros</button>
      </div>

      <h4 className="text-center mb-4">Total Recaudado (Filtro Actual): ${totalRecaudado.toFixed(2)}</h4>

      {loading ? <p>Cargando pedidos...</p> :
      orders.length === 0 ? <p className="text-center">No se encontraron pedidos con los filtros seleccionados.</p> :
      (
        <div className="row">
          {orders.map((order) => (
            <div key={order.id} className="col-12 col-md-6">
                <div className="card mb-4 order-card">
                  <div className="card-body">
                    <p className="card-title">pedido: #{order.number}</p>
                    <h4 className="card-title">{order.client}</h4>
                    <h6 className="card-title">{order.vendedorName}</h6>
                    <p className="card-subtitle mb-2 text-muted">Fecha: {format(new Date(order.date + 'T00:00:00'), "dd/MM/yyyy")}</p>
                    <p><strong>Total: </strong>${Number(order.total).toFixed(2)}</p>
                    <div className="mt-4">
                      <strong>Productos:</strong>
                      <div className="list-group mt-2" style={{maxHeight: '150px', overflowY: 'auto'}}>
                        {order.items?.map((item, index) => (
                          <div key={index} className="list-group-item">
                            X{item.quantity} <strong>{item.name}</strong>: - ${ (Number(item.price) * item.quantity).toFixed(2) }
                          </div>
                        ))}
                      </div>
                    </div>
                    <br />
                    <div className="d-flex justify-content-between mb-3">
                      <button className={`btn ${order.pagado === true ? "btn-success" : order.pagado === "half" ? "btn-info" : "btn-warning"} btn-sm mx-2`}
                        onClick={() => { const nextState = order.pagado === false ? "half" : order.pagado === "half" ? true : false; updateOrderStatusHandler(order.id, "pagado", nextState); }}>
                        {order.pagado === true ? "Cobrado" : order.pagado === "half" ? "50%" : "Pendiente"}
                      </button>
                      <button className={`btn ${order.entregado ? "btn-success" : "btn-warning"} btn-sm mx-2`} onClick={() => updateOrderStatusHandler(order.id, "entregado", !order.entregado)}>
                        {order.entregado ? "Entregado" : "Pendiente"}
                      </button>
                    </div>
                    <div className="d-flex justify-content-center mb-3">
                      <button className="btn btn-primary" onClick={() => generatePDF(order)}>PDF</button>
                    </div>
                    <div className="d-flex justify-content-center mb-3">
                      <button className="btn btn-danger btn-sm mx-2" disabled={deletingOrderIds.includes(order.id)} onClick={() => handleDeleteOrder(order.id, order.items)}>
                        {deletingOrderIds.includes(order.id) ? "Eliminando..." : "Eliminar"}
                      </button>
                      <button className="btn btn-warning btn-sm mx-2" disabled={editingOrderIds.includes(order.id)} onClick={() => handleEditOrder(order)}>
                        {editingOrderIds.includes(order.id) ? "Cargando..." : "Editar"}
                      </button>
                    </div>
                  </div>
                </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersList;