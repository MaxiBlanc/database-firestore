import { useState, useEffect } from "react";
import { getOrders } from "../firebase/api"; // Asegúrate de tener esta función en tu archivo API
import "./OrdersList.css"; // Asegúrate de tener el archivo CSS

const OrdersList = () => {
  const [orders, setOrders] = useState([]);

  // Función para obtener pedidos de Firestore
  const fetchOrders = async () => {
    const querySnapshot = await getOrders(); // Función en la API
    const docs = [];
    querySnapshot.forEach((doc) => {
      docs.push({ ...doc.data(), id: doc.id });
    });
    setOrders(docs);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="container p-4">
      <h2 className="text-center mb-4">Pedidos Guardados</h2>
      {orders.length === 0 ? (
        <p className="text-center">No hay pedidos guardados.</p>
      ) : (
        <div className="row">
          {orders.map((order) => (
            <div key={order.id} className="col-md-6">
              <div className="card mb-4 order-card">
                <div className="card-body">
                  <h4 className="card-title">{order.name}</h4>
                  <p className="card-subtitle mb-2 text-muted">Fecha: {order.date}</p>
                  <p><strong>Total:</strong> ${order.total}</p>
                  <ul className="list-group">
                    {order.items.map((item, index) => (
                      <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                        {item.name}
                        <span>
                          ({item.quantity} unidades) - ${item.price * item.quantity}
                        </span>
                      </li>
                    ))}
                  </ul>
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
