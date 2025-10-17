import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
// Importamos directamente las funciones de Firestore
import { db } from "../firebase/config";
import { doc, onSnapshot } from "firebase/firestore";

const OrderDetailsPage = () => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const { parentOrderId, orderId } = useParams(); // Asumo que usas 'orderId' para el ID del documento

  useEffect(() => {
    // Verificamos que tengamos un ID antes de intentar la suscripción
    if (!orderId) {
        setLoading(false);
        console.error("No se proporcionó un ID de pedido.");
        return;
    }
    
    // Creamos una referencia directa al documento del pedido.
    // Asumo que tu colección de pedidos se llama 'orders'. 
    // Si es una subcolección, la ruta sería 'parentCollection/${parentOrderId}/orders/${orderId}'
    const docRef = doc(db, "orders", orderId);

    // Nos suscribimos al documento en tiempo real.
    const unsubscribe = onSnapshot(docRef, (doc) => {
      if (doc.exists()) {
        // Si el documento existe, actualizamos el estado con sus datos.
        setOrder({ id: doc.id, ...doc.data() });
      } else {
        // Si el documento no se encuentra.
        console.error("No se encontró el pedido con el ID:", orderId);
        setOrder(null);
      }
      setLoading(false); // Dejamos de cargar una vez que tenemos respuesta
    }, (error) => {
        // Manejo de errores de la suscripción
        console.error("Error al obtener los detalles del pedido:", error);
        setLoading(false);
    });

    // Devolvemos la función de limpieza para cerrar la conexión al salir de la página.
    return () => unsubscribe();

  }, [orderId]); // El efecto depende solo del 'orderId'

  if (loading) {
    return <div className="text-center mt-5"><h4>Cargando...</h4></div>;
  }

  // El JSX no necesita ningún cambio, es perfecto.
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
            <strong>Fecha:</strong> {order.date}
          </p>
          <p>
            <strong>Total:</strong> ${order.total}
          </p>
          <p>
            <strong>Vendedor:</strong> {order.vendedorName}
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
              <span style={{ color: order.pagado ? "#28a745" : "#dc3545", fontWeight: 'bold' }}>
                {order.pagado ? "Pagado" : "Pendiente"}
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
        <p className="text-center mt-5">Pedido no encontrado.</p>
      )}
    </div>
  );
};

export default OrderDetailsPage;
