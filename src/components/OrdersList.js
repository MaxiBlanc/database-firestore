import { useState, useEffect, useCallback} from "react";
import { getOrders2, updateOrderStatus, updateProduct } from "../firebase/api";
import jsPDF from "jspdf";
import imagedg from "../WhatsApp Image 2024-11-11 at 07.52.10.jpeg";
import { format, parse, isValid } from "date-fns"; // Importamos funciones de date-fns
import {
  doc,
  getDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";


const OrdersList = () => {
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [deliveryFilter, setDeliveryFilter] = useState("all");
  const [totalRecaudado, setTotalRecaudado] = useState(0); // Estado para el total recaudado

  
  const handleDeleteOrder = async (orderId, items) => {
    const password = prompt("Por favor, ingresa la contraseña para eliminar el pedido:");
  
    if (password !== "1015") {
      alert("Contraseña incorrecta. No se puede eliminar el pedido.");
      return; // Salir de la función si la contraseña es incorrecta
    }
  
    try {
      // 1. Actualizar el stock de los productos de este pedido
      for (const item of items) {
        const productRef = doc(db, "Products", item.id); // Obtener el documento del producto
        const productSnap = await getDoc(productRef);
  
        if (productSnap.exists()) {
          const productData = productSnap.data();
          const updatedStock = productData.stock + item.quantity; // Actualizar el stock
          await updateProduct(item.id, { stock: updatedStock }); // Actualizar el producto en la base de datos
        } else {
          console.error(`Producto con ID ${item.id} no encontrado.`);
        }
      }
  
      // 2. Eliminar el pedido de la colección 'Orders' en Firestore
      const orderRef = doc(db, "Orders", orderId); // Obtener el documento del pedido
      await deleteDoc(orderRef); // Eliminar el pedido de la base de datos
  
      // 3. Eliminar el pedido de la lista de pedidos local
      setOrders(orders.filter(order => order.id !== orderId)); // Elimina el pedido de la lista de pedidos local
      setFilteredOrders(filteredOrders.filter(order => order.id !== orderId)); // Elimina el pedido de los pedidos filtrados
  
      alert("Pedido eliminado y stock actualizado correctamente.");
    } catch (error) {
      console.error("Error al eliminar el pedido:", error);
      alert("Hubo un error al eliminar el pedido.");
    }
  };
  


  const fetchOrders = async () => {
    try {
      const orders = await getOrders2();  // Obtener los pedidos desde Firestore
      console.log("Pedidos obtenidos:", orders); // Log para verificar los pedidos
      setOrders(orders);  // Actualiza el estado con los pedidos
      setFilteredOrders(orders);  // También actualiza el estado de los pedidos filtrados
    } catch (error) {
      console.error("Error al obtener los pedidos: ", error);
    }
  };
    

  const fetchClients = useCallback(() => {
    const clientList = orders.map(order => order.client);
    setClients([...new Set(clientList)]);
  }, [orders]); // 'orders' es la dependencia para 'fetchClients'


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
  const parsedDate = parse(dateString, "yyyy-MM-dd", new Date());
  // Asegúrate de que la fecha es válida
  return isValid(parsedDate) ? parsedDate : null;
};

const adjustDateForTimezone = (dateString) => {
  const date = new Date(dateString);
  date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
  return date;
};


  
  const applyFilters = useCallback(() => {
    let filtered = orders;
  
    if (selectedClient) {
      filtered = filtered.filter(order =>
        order.client.toLowerCase().includes(selectedClient.toLowerCase())
      );
    }
  
    if (startDate) {
      const start = parse(startDate, "yyyy-MM-dd", new Date());
      filtered = filtered.filter(order => {
        const orderDate = convertToDate(order.date);
        return orderDate >= start;
      });
    }
  
    if (endDate) {
      const end = parse(endDate, "yyyy-MM-dd", new Date());
      filtered = filtered.filter(order => {
        const orderDate = convertToDate(order.date);
        return orderDate <= end;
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
  
    // Calcular el total recaudado de los pedidos filtrados
    const total = filtered.reduce((sum, order) => sum + order.total, 0);
    setTotalRecaudado(total);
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
    setTotalRecaudado(orders.reduce((sum, order) => sum + order.total, 0)); // Actualiza el total sin filtros
  };
  
 const updateOrderStatusHandler = async (orderId, field, value) => {
    const password = prompt("Ingrese la contraseña para confirmar el cambio:");
    
    if (password === "1015") {
      await updateOrderStatus(orderId, { [field]: value });
      const updatedOrders = orders.map(order =>
        order.id === orderId ? { ...order, [field]: value } : order
      );
      setOrders(updatedOrders);
      setFilteredOrders(updatedOrders);
      alert("Cambio realizado con éxito.");
    } else {
      alert("Contraseña incorrecta. No se realizó el cambio.");
    }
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
    centerText(doc, `${format(adjustDateForTimezone(order.date), "dd/MM/yyyy")}`, 40);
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

      <br></br>
      <h4 className="text-center mb-4">Total Recaudado: ${totalRecaudado}</h4>


      {filteredOrders.length === 0 ? (
        <p className="text-center">No hay pedidos guardados para este cliente o fecha.</p>
      ) : (
<div className="row">
  {filteredOrders.map((order) => (
    <div key={order.id} className="col-12 col-md-6">
      <div className="card mb-4 order-card">
        <div className="card-body">
        <p className="card-title">pedido: #{order.number}</p>
          <h4 className="card-title">{order.client}</h4>
          <p className="card-subtitle mb-2 text-muted">Fecha: <td>{format(adjustDateForTimezone(order.date), "dd/MM/yyyy")}</td></p>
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
          <div className="d-flex justify-content-center mb-3">
          <button
            className="btn btn-danger btn-sm"
            onClick={() => handleDeleteOrder(order.id, order.items)}
          >
            Eliminar Pedido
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