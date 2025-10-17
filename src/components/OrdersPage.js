import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/config";
import { Link } from "react-router-dom";

const OrdersPage = () => {
  const [clientsOrders, setClientsOrders] = useState({});
  const [filteredClients, setFilteredClients] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    // Consulta 1: Pedidos con cobro pendiente (pagado es `false` o `half`)
    const pendingPaymentQuery = query(
      collection(db, "Orders"),
      where("pagado", "!=", true)
    );

    // Consulta 2: Pedidos con entrega pendiente
    const pendingDeliveryQuery = query(
      collection(db, "Orders"),
      where("entregado", "==", false)
    );

    // Creamos los listeners para ambas consultas
    const unsubscribePayment = onSnapshot(pendingPaymentQuery, (paymentSnapshot) => {
        const paymentOrders = paymentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        const unsubscribeDelivery = onSnapshot(pendingDeliveryQuery, (deliverySnapshot) => {
            const deliveryOrders = deliverySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // Unimos los resultados y eliminamos duplicados
            const allPendingOrders = new Map();
            [...paymentOrders, ...deliveryOrders].forEach(order => {
                allPendingOrders.set(order.id, order);
            });
            const uniquePendingOrders = Array.from(allPendingOrders.values());

            // Agrupamos los pedidos por cliente (tu lógica original, pero con menos datos)
            const groupedOrders = uniquePendingOrders.reduce((acc, order) => {
                if (!acc[order.client]) {
                    acc[order.client] = { pendientePago: [], pendienteEntrega: [] };
                }
                // Usamos `order.pagado !== true` para incluir `false` y `half`
                if (order.pagado !== true) { 
                    acc[order.client].pendientePago.push(order);
                }
                if (!order.entregado) {
                    acc[order.client].pendienteEntrega.push(order);
                }
                return acc;
            }, {});

            setClientsOrders(groupedOrders);
            setFilteredClients(groupedOrders);
            setLoading(false);
        });

        // Limpieza del segundo listener
        return () => unsubscribeDelivery();
    });

    // Limpieza del primer listener
    return () => unsubscribePayment();
  }, []);

  // Tu lógica de búsqueda en el cliente está bien, ya que opera sobre un set de datos pequeño.
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredClients(clientsOrders);
    } else {
      const filtered = Object.keys(clientsOrders)
        .filter(clientName => clientName.toLowerCase().includes(searchTerm.toLowerCase()))
        .reduce((acc, key) => {
          acc[key] = clientsOrders[key];
          return acc;
        }, {});
      setFilteredClients(filtered);
    }
  }, [searchTerm, clientsOrders]);

  if (loading) {
    return <div className="container p-4 text-center"><h4>Cargando pedidos pendientes...</h4></div>;
  }

  return (
    <div className="container p-4" style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <h2 className="text-center mb-4">Pedidos Pendientes por Cliente</h2>

      <input
        type="text"
        placeholder="Buscar cliente..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="form-control mb-4 mx-auto"
        style={{ maxWidth: "400px" }}
      />

      {Object.keys(filteredClients).length === 0 ? (
        <p className="text-center">¡Excelente! No hay pedidos pendientes.</p>
      ) : (
        Object.keys(filteredClients).sort().map((clientName) => ( // .sort() para ordenar alfabéticamente
          <div key={clientName} className="card mb-4">
            <div className="card-header">
                <h4 className="mb-0">Cliente: {clientName}</h4>
            </div>
            <div className="card-body">
              {filteredClients[clientName].pendientePago.length > 0 && (
                <div className="mb-3">
                  <h5 style={{ color: "#dc3545" }}>Cobros pendientes:</h5>
                  <div className="d-flex flex-wrap">
                    {filteredClients[clientName].pendientePago.map((order) => (
                      <Link
                        key={order.id}
                        to={`/order/${order.id}`} // Asegúrate que esta ruta coincida con tu router
                        className="btn btn-outline-danger me-2 mb-2"
                      >
                        #{order.number}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {filteredClients[clientName].pendienteEntrega.length > 0 && (
                <div>
                  <h5 style={{ color: "#198754" }}>Entregas pendientes:</h5>
                  <div className="d-flex flex-wrap">
                    {filteredClients[clientName].pendienteEntrega.map((order) => (
                      <Link
                        key={order.id}
                        to={`/order/${order.id}`} // Asegúrate que esta ruta coincida con tu router
                        className="btn btn-outline-success me-2 mb-2"
                      >
                        #{order.number}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default OrdersPage;