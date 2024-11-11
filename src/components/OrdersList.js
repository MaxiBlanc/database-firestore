import { useState, useEffect, useCallback} from "react";
import { getOrders, updateOrderStatus } from "../firebase/api";
import jsPDF from "jspdf";
import imagedg from "../WhatsApp Image 2024-11-11 at 07.52.10.jpeg";

const OrdersList = () => {
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [startDate, setStartDate] = useState("2024-01-01"); // Inicializa en 1 de enero de 2024
  const [endDate, setEndDate] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [deliveryFilter, setDeliveryFilter] = useState("all");

  const fetchOrders = async () => {
    const querySnapshot = await getOrders();
    const docs = [];
    querySnapshot.forEach((doc) => {
      docs.push({ ...doc.data(), id: doc.id });
    });
    setOrders(docs);
    setFilteredOrders(docs);
  };

  const fetchClients = useCallback(() => {
    const clientList = orders.map(order => order.client);
    setClients([...new Set(clientList)]);
  }, [orders]); // 'orders' es la dependencia para 'fetchClients'

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]; // Obtiene la fecha de hoy en formato "YYYY-MM-DD"
    setEndDate(today); // Inicializa el estado endDate con la fecha actual
  }, []);
  

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (orders.length > 0) {
      fetchClients();
    }
  }, [orders, fetchClients]);

  const filterOrdersByClient = (clientName) => {
    setSearchTerm(clientName);
    setSelectedClient(clientName);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setSelectedClient(value);
  };

  const convertToDate = (dateString) => {
    const [day, month, year] = dateString.split('/');
    return new Date(`${year}-${month}-${day}`);
  };
  
  const applyFilters = useCallback(() => {
    let filtered = orders;
  
    if (selectedClient) {
      filtered = filtered.filter(order =>
        order.client.toLowerCase().includes(selectedClient.toLowerCase())
      );
    }
  
    if (startDate) {
      const start = new Date(startDate);
      const startDateISO = start.toISOString().split('T')[0];  // Convertir a YYYY-MM-DD
      filtered = filtered.filter(order => {
        const orderDate = convertToDate(order.date).toISOString().split('T')[0];  // Asegúrate de convertir la fecha del pedido también
        return orderDate >= startDateISO;
      });
    }
  
    if (endDate) {
      const end = new Date(endDate);
      const endDateISO = end.toISOString().split('T')[0];  // Convertir a YYYY-MM-DD
      filtered = filtered.filter(order => {
        const orderDate = convertToDate(order.date).toISOString().split('T')[0];  // Asegúrate de convertir la fecha del pedido también
        return orderDate <= endDateISO;
      });
    }
  
    if (paymentFilter === "paid") {
      filtered = filtered.filter(order => order.pagado);
    } else if (paymentFilter === "pending") {
      filtered = filtered.filter(order => !order.pagado);
    }
  
    if (deliveryFilter === "delivered") {
      filtered = filtered.filter(order => order.entregado);
    } else if (deliveryFilter === "pending") {
      filtered = filtered.filter(order => !order.entregado);
    }
  
    setFilteredOrders(filtered);
  }, [orders, selectedClient, startDate, endDate, paymentFilter, deliveryFilter]);
  
  

  useEffect(() => {
    applyFilters();
  }, [searchTerm, selectedClient, startDate, endDate, paymentFilter, deliveryFilter, orders, applyFilters]);
  
  const resetFilters = () => {
    setSearchTerm("");
    setSelectedClient(null);
    setStartDate("");
    setEndDate("");
    setPaymentFilter("all");
    setDeliveryFilter("all");
    setFilteredOrders(orders);
  };

  const updateOrderStatusHandler = async (orderId, field, value) => {
    await updateOrderStatus(orderId, { [field]: value });
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, [field]: value } : order
    );
    setOrders(updatedOrders);
    setFilteredOrders(updatedOrders);
  };

  const centerText = (doc, text, yPosition) => {
    const pageWidth = doc.internal.pageSize.width;
    const textWidth = doc.getStringUnitWidth(text) * doc.internal.getFontSize() / doc.internal.scaleFactor;
    const x = (pageWidth - textWidth) / 2;
    doc.text(text, x, yPosition);
  };
  
  const centerImage = (doc, image, width, height, yPosition) => {
    const pageWidth = doc.internal.pageSize.width;
    const x = (pageWidth - width) / 2;
    doc.addImage(image, "JPEG", x, yPosition, width, height);
  };

  const generatePDF = (order) => {
    const doc = new jsPDF();

    centerImage(doc, imagedg, 28, 24, 10);

    doc.setFontSize(10);
    centerText(doc, `${order.date}`, 40);
    doc.setFontSize(12);
    centerText(doc, `${order.client}`, 47);
    doc.setFontSize(13);
    centerText(doc, `$ ${order.total}`, 54);

    doc.setFontSize(10);
    doc.text("Productos:", 10, 70);
    order.items.forEach((item, index) => {
      doc.text(`X${item.quantity}  ${item.name}  -  $${item.price * item.quantity}`, 10, 80 + index * 10);
    });

    doc.save(`pedido_${order.client}_${order.date}.pdf`);
  };

  return (
    <div className="container p-4">
      <h2 className="text-center mb-4">Pedidos Guardados</h2>

      <div className="mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Buscar o seleccionar cliente"
          value={searchTerm}
          onChange={handleSearchChange}
        />
        {searchTerm && (
          <ul className="list-group mt-2">
            {clients.filter(client => client.toLowerCase().includes(searchTerm.toLowerCase())).map((client, index) => (
              <li
                key={index}
                className="list-group-item"
                onClick={() => filterOrdersByClient(client)}
                style={{ cursor: 'pointer' }}
              >
                {client}
              </li>
            ))}
          </ul>
        )}
      </div>
          {selectedClient && (
            <div className="mb-3">
              <strong>Cliente seleccionado:</strong> {selectedClient}
            </div>
          )}
<div className="row">
  <div className="col-12 col-sm-3 mb-3">
    <label>Fecha desde:</label>
    <input
      type="date"
      className="form-control"
      value={startDate}
      onChange={(e) => setStartDate(e.target.value)}
    />
  </div>

  <div className="col-12 col-sm-3 mb-3">
    <label>Fecha hasta:</label>
    <input
      type="date"
      className="form-control"
      value={endDate}
      onChange={(e) => setEndDate(e.target.value)}
    />
  </div>
  <div className="col-12 col-sm-3 mb-3">
    <label>Entrega:</label>
    <select
      className="form-control"
      value={deliveryFilter}
      onChange={(e) => setDeliveryFilter(e.target.value)}
    >
      <option value="all">Todos</option>
      <option value="delivered">Entregado</option>
      <option value="pending">Pendiente</option>
    </select>
  </div>

  <div className="col-12 col-sm-3 mb-3">
    <label>Cobro:</label>
    <select
      className="form-control"
      value={paymentFilter}
      onChange={(e) => setPaymentFilter(e.target.value)}
    >
      <option value="all">Todos</option>
      <option value="paid">Cobrado</option>
      <option value="pending">Pendiente</option>
    </select>
  </div>

</div>

      <div className="mb-3">
        <button className="btn btn-secondary" onClick={resetFilters}>Todos</button>
      </div>


      {filteredOrders.length === 0 ? (
        <p className="text-center">No hay pedidos guardados para este cliente o fecha.</p>
      ) : (
<div className="row">
  {filteredOrders.map((order) => (
    <div key={order.id} className="col-12 col-md-6">
      <div className="card mb-4 order-card">
        <div className="card-body">
          <h4 className="card-title">{order.client}</h4>
          <p className="card-subtitle mb-2 text-muted">Fecha: {order.date}</p>
          <p><strong>Total: </strong>${order.total}</p>

          {/* Espaciado entre los productos y los botones */}
          <div className="mt-4">
            <strong>Productos:</strong>
            <div className="list-group mt-2">
              {order.items && order.items.length > 0 ? (
                order.items.map((item, index) => (
                  <div key={index} className="list-group-item">
                    X{item.quantity} <strong>{item.name}</strong>: - ${item.price * item.quantity}
                  </div>
                ))
              ) : (
                <p>No hay productos para este pedido.</p>
              )}
            </div>
          </div>
          <br></br>

          {/* Botones de pago y entrega */}
          <div className="d-flex justify-content-between mb-3">
            <button
              className={`btn ${order.pagado ? 'btn-success' : 'btn-warning'} btn-sm mx-2`}
              onClick={() => updateOrderStatusHandler(order.id, 'pagado', !order.pagado)}
            >
              {order.pagado ? 'Cobro Realizado' : 'Cobro Pendiente'}
            </button>
            <button
              className={`btn ${order.entregado ? 'btn-success' : 'btn-warning'} btn-sm mx-2`}
              onClick={() => updateOrderStatusHandler(order.id, 'entregado', !order.entregado)}
            >
              {order.entregado ? 'Entrega Realizada' : 'Entrega Pendiente'}
            </button>
          </div>

          {/* Botón Descargar PDF centrado */}
          <div className="d-flex justify-content-center mb-3">
            <button
              className="btn btn-primary"
              onClick={() => generatePDF(order)}
            >
              Descargar PDF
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
