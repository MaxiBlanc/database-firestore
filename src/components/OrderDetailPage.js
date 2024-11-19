import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getOrderById } from "../firebase/api"; // Función para obtener los pedidos por id

const OrderDetailsPage = () => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const { parentOrderId, orderId } = useParams();

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const orderData = await getOrderById(parentOrderId, orderId);
        console.log("Detalles del pedido:", orderData);
        setOrder(orderData);
      } catch (error) {
        console.log("parentOrderId:", parentOrderId);
        console.log("orderId:", orderId);
        console.error("Error al obtener los detalles del pedido:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [parentOrderId, orderId]);

  if (loading) {
    return <div>Cargando...</div>; // Indicador de carga
  }

  return (
    <div className="container p-4">
      {order ? (
        <div
          style={{
            padding: "1.5rem",
            border: "2px solid #007bff", // Borde azul (color primario)
            borderRadius: "8px",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", // Sombra ligera
            backgroundColor: "transparent", // Fondo blanco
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
            <strong>Fecha:</strong> {order.date}
          </p>
          <p>
            <strong>Total:</strong> ${order.total}
          </p>

          <h4 style={{ color: "#007bff", marginTop: "1rem" }}>Productos:</h4>
          <ul style={{ paddingLeft: "1.5rem" }}>
            {order.items.map((item, index) => (
              <li key={index} style={{ marginBottom: "0.5rem" }}>
                {item.name} - Cantidad: {item.quantity} - Precio: ${item.price}
              </li>
            ))}
          </ul>

          <div style={{ marginTop: "1rem" }}>
            <p>
              <strong>Estado de pago:</strong>{" "}
              <span style={{ color: order.pagado ? "#28a745" : "#dc3545" }}>
                {order.pagado ? "Pagado" : "Pendiente"}
              </span>
            </p>
            <p>
              <strong>Estado de entrega:</strong>{" "}
              <span style={{ color: order.entregado ? "#28a745" : "#dc3545" }}>
                {order.entregado ? "Entregado" : "Pendiente"}
              </span>
            </p>
          </div>
        </div>
      ) : (
        <p>Pedido no encontrado.</p>
      )}
    </div>
  );
};

export default OrderDetailsPage;
