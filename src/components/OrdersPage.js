import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore"; 
import { db } from "../firebase/config"; 
import { Link } from "react-router-dom";

const OrdersPage = () => {
  const [clientsOrders, setClientsOrders] = useState({});
  const [filteredClients, setFilteredClients] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      const ordersRef = collection(db, "Orders");

      try {
        const querySnapshot = await getDocs(ordersRef);
        const ordersData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        const groupedOrders = ordersData.reduce((acc, order) => {
          if (!acc[order.client]) {
            acc[order.client] = { pendientePago: [], pendienteEntrega: [] };
          }
          if (!order.pagado) {
            acc[order.client].pendientePago.push(order);
          }
          if (!order.entregado) {
            acc[order.client].pendienteEntrega.push(order);
          }
          return acc;
        }, {});

        setClientsOrders(groupedOrders);
        setFilteredClients(groupedOrders); // iniciar con todo
      } catch (error) {
        console.error("Error al obtener pedidos:", error);
      }
    };

    fetchOrders();
  }, []);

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

  return (
    <div className="container p-4" style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <h2>Pedidos Pendientes</h2>

      <input
        type="text"
        placeholder="Buscar cliente..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{
          padding: "0.5rem",
          marginBottom: "1rem",
          width: "100%",
          maxWidth: "300px",
          borderRadius: "4px",
          border: "1px solid #ccc"
        }}
      />
        <h4 style={{ fontSize: "1.5rem", fontWeight: "bold", marginBottom: "1rem", color: "white" }}>
              Selecciona el cliente:
            </h4>

      {Object.keys(filteredClients).length === 0 ? (
        <p>No hay pedidos pendientes.</p>
      ) : (
        Object.keys(filteredClients).map((clientName) => (
          <div
            key={clientName}
            className="card mb-4"
            style={{
              padding: "1.5rem",
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
              borderRadius: "8px",
              border: "2px solid #007bff",
              backgroundColor: "transparent",
            }}
          >
            <h4 style={{ fontSize: "1.5rem", fontWeight: "bold", marginBottom: "1rem", color: "white" }}>
              Cliente: {clientName}
            </h4>

            {filteredClients[clientName].pendientePago.length > 0 && (
              <div style={{ marginBottom: "0rem" }}>
                <h5 style={{ fontSize: "1.25rem", marginBottom: "0rem", color: "#007bff" }}>
                  Cobros pendientes:
                </h5>
                <div style={{ display: "flex", flexWrap: "wrap" }}>
                  {filteredClients[clientName].pendientePago.map((order) => (
                    <Link
                      key={order.id}
                      to={`/order/${order.id}`}
                      className="btn btn-link"
                      style={{
                        marginRight: "1rem",
                        marginBottom: "0rem",
                        fontSize: "1rem",
                        color: "#007bff",
                        textDecoration: "none",
                      }}
                    >
                      #{order.number}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {filteredClients[clientName].pendienteEntrega.length > 0 && (
              <div>
                <h5 style={{ fontSize: "1.25rem", marginBottom: "0rem", color: "#28a745" }}>
                  Entregas pendientes:
                </h5>
                <div style={{ display: "flex", flexWrap: "wrap" }}>
                  {filteredClients[clientName].pendienteEntrega.map((order) => (
                    <Link
                      key={order.id}
                      to={`/order/${order.id}`}
                      className="btn btn-link"
                      style={{
                        marginRight: "1rem",
                        marginBottom: "0rem",
                        fontSize: "1rem",
                        color: "#28a745",
                        textDecoration: "none",
                      }}
                    >
                      #{order.number}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default OrdersPage;
