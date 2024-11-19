import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore"; 
import { db } from "../firebase/config"; 
import { Link } from "react-router-dom";

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [clientsOrders, setClientsOrders] = useState({});

  useEffect(() => {
    const fetchOrders = async () => {
      const ordersRef = collection(db, "Orders");
  
      try {
        // Obtener todos los pedidos
        const querySnapshot = await getDocs(ordersRef);
        const ordersData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
  
        setOrders(ordersData);
  
        // Organizar los pedidos por cliente
        const groupedOrders = ordersData.reduce((acc, order) => {
          if (!acc[order.client]) {
            acc[order.client] = { pendientePago: [], pendienteEntrega: [] };
          }
  
          // Agregar según el estado de 'pagado' y 'entregado'
          if (!order.pagado) {
            acc[order.client].pendientePago.push(order);
          }
  
          if (!order.entregado) {
            acc[order.client].pendienteEntrega.push(order);
          }
  
          return acc;
        }, {});
  
        setClientsOrders(groupedOrders); // Guardar agrupados por cliente
      } catch (error) {
        console.error("Error al obtener pedidos:", error);
      }
    };
  
    fetchOrders();
  }, []);
  
  return (
    <div className="container p-4" style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <h2>Pedidos Pendientes</h2>

      {Object.keys(clientsOrders).length === 0 ? (
        <p>No hay pedidos pendientes.</p>
      ) : (
        Object.keys(clientsOrders).map((clientName) => (
          <div
            key={clientName}
            className="card mb-4"
            style={{
              padding: "1.5rem",
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", // Sombra de la tarjeta
              borderRadius: "8px",
              border: "2px solid #007bff",  // Borde color primario
              backgroundColor: "transparent", // Sin fondo en la tarjeta
            }}
          >
            <h4
              style={{
                fontSize: "1.5rem",
                fontWeight: "bold",
                marginBottom: "1rem",
                color: "white",
              }}
            >
              Cliente: {clientName}
            </h4>

            {/* Pedidos pendientes de pago */}
            {clientsOrders[clientName].pendientePago.length > 0 && (
              <div style={{ marginBottom: "0rem" }}>
                <h5
                  style={{
                    fontSize: "1.25rem",
                    marginBottom: "0rem",
                    color: "#007bff",
                  }}
                >
                  Cobros pendientes:
                </h5>
                <div style={{ display: "flex", flexWrap: "wrap" }}>
                  {clientsOrders[clientName].pendientePago.map((order) => (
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

            {/* Pedidos pendientes de entrega */}
            {clientsOrders[clientName].pendienteEntrega.length > 0 && (
              <div>
                <h5
                  style={{
                    fontSize: "1.25rem",
                    marginBottom: "0rem",
                    color: "#28a745",
                  }}
                >
                  Entregas pendientes:
                </h5>
                <div style={{ display: "flex", flexWrap: "wrap" }}>
                  {clientsOrders[clientName].pendienteEntrega.map((order) => (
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
