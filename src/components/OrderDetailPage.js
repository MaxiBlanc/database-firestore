import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { db } from "../firebase/config";
import { doc, onSnapshot } from "firebase/firestore";
import { format } from "date-fns"; // Importar format para la fecha

const OrderDetailsPage = () => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const { orderId } = useParams();

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      console.error("No se proporcionó un ID de pedido.");
      return;
    }
    
    // Corregido: El nombre de la colección es "Orders" (con 'O' mayúscula)
    const docRef = doc(db, "Orders", orderId);

    const unsubscribe = onSnapshot(docRef, (doc) => {
      if (doc.exists()) {
        setOrder({ id: doc.id, ...doc.data() });
      } else {
        console.error("No se encontró el pedido con el ID:", orderId);
        setOrder(null);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error al obtener los detalles del pedido:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [orderId]);

  if (loading) {
    return <div className="text-center mt-5"><h4>Cargando...</h4></div>;
  }

  return (
    <div className="container p-4">
      {order ? (
        <div
          style={{
            padding: "1.5rem",
            border: "2px solid #007bff",
            borderRadius: "8px",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
            backgroundColor: "#fff",
            maxWidth: "600px",
            margin: "0 auto",
          }}
        >
          <h2 style={{ color: "#007bff", fontWeight: "bold", textAlign: "center" }}>
            Detalles del Pedido #{order.number}
          </h2>
          <p>
            <strong>Cliente:</strong> {order.client}
          </p>
          <p>
            {/* Usamos format para mostrar la fecha de forma legible */}
            <strong>Fecha:</strong> {order.date ? format(new Date(order.date + 'T00:00:00'), "dd/MM/yyyy") : 'N/A'}
          </p>
          <p>
            <strong>Total:</strong> ${order.total.toFixed(2)}
          </p>
          <p>
            <strong>Vendedor:</strong> {order.vendedorName}
          </p>

          <h4 style={{ color: "#007bff", marginTop: "1rem" }}>Productos:</h4>
          <ul style={{ paddingLeft: "1.5rem" }}>
            {order.items.map((item, index) => (
              <li key={index} style={{ marginBottom: "0.5rem" }}>
                {item.quantity} x {item.name} - ${item.price.toFixed(2)} c/u
              </li>
            ))}
          </ul>

          <div style={{ marginTop: "1rem" }}>
            <p>
              <strong>Estado de pago:</strong>{" "}
              <span style={{ color: order.pagado === true ? "#28a745" : (order.pagado === 'half' ? '#0dcaf0' : '#dc3545'), fontWeight: 'bold' }}>
                {order.pagado === true ? "Pagado" : (order.pagado === 'half' ? '50% Pagado' : "Pendiente")}
              </span>
            </p>
            <p>
              <strong>Estado de entrega:</strong>{" "}
              <span style={{ color: order.entregado ? "#28a745" : "#dc3545", fontWeight: 'bold' }}>
                {order.entregado ? "Entregado" : "Pendiente"}
              </span>
            </p>
          </div>
        </div>
      ) : (
        <p className="text-center mt-5">Pedido no encontrado o no tienes permiso para verlo.</p>
      )}
    </div>
  );
};

export default OrderDetailsPage;
