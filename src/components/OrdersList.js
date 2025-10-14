import { useState, useEffect, useCallback } from "react";
import { getOrders2, updateOrderStatus, updateProduct } from "../firebase/api";
import jsPDF from "jspdf";
import imagedg from "../WhatsApp Image 2024-11-11 at 07.52.10.jpeg";
import { format, parse, isValid } from "date-fns";
import { doc, getDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/config";
import { useCart } from "../context/CartContext"; // asegurate de importar el contexto
import { toast } from "react-toastify";



const OrdersList = () => {
  const adminEmail = "admin@demo-distribuidora.com";

  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [deliveryFilter, setDeliveryFilter] = useState("all");
  const [totalRecaudado, setTotalRecaudado] = useState(0);
  const { clearCart, setCartItems } = useCart();
// --- arriba en tu componente ---
const [currentPage, setCurrentPage] = useState(1);
const ordersPerPage = 10;

// Calcular pedidos para la página actual
const indexOfLastOrder = currentPage * ordersPerPage;
const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);

// Número total de páginas
const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

// --- Estados nuevos --- para retardar botones al ser clickeados
const [deletingOrderIds, setDeletingOrderIds] = useState([]);
const [editingOrderIds, setEditingOrderIds] = useState([]);


const goToPage = (pageNumber) => {
  if (pageNumber >= 1 && pageNumber <= totalPages) {
    setCurrentPage(pageNumber);
  }
};

  // Nuevo estado para email usuario logueado
  const [userEmail, setUserEmail] = useState(null);

  // Solo para admin: lista de vendedores y filtro por vendedor
  const [vendedores, setVendedores] = useState([]);
  const [vendedorFiltro, setVendedorFiltro] = useState("");

  // Detectar usuario logueado
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserEmail(user.email);
        // Si es admin, limpiar filtro vendedor para que pueda elegir
        if (user.email === adminEmail) {
          setVendedorFiltro("");
        } else {
          // Si es usuario normal, no hay filtro vendedor
          setVendedorFiltro("");
        }
      } else {
        setUserEmail(null);
        setVendedorFiltro("");
      }
    });
    return () => unsubscribe();
  }, []);

  const handleEditOrder = async (order) => {
  // Evitar doble clic
  if (editingOrderIds.includes(order.id)) return;

  setEditingOrderIds((prev) => [...prev, order.id]);

  try {
    if (!order || !order.items?.length) {
      toast.error("El pedido no tiene productos.");
      return;
    }

    clearCart();

    const newCart = order.items.map((item) => ({
      id: item.id,
      name: item.name,
      img: item.img || item.imgUrl || "",
      price: item.price,
      stock: item.stock ?? 0,
      quantity: item.quantity,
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
    // Liberar botón
    setEditingOrderIds((prev) => prev.filter((id) => id !== order.id));
  }
};

// const handleEditOrder = async (order) => {
//   try {
//     if (!order || !order.items || order.items.length === 0) {
//       toast.error("El pedido no tiene productos.");
//       return;
//     }

//     // 1) Vaciar carrito
//     clearCart();

//     // 2) Reconstruir el nuevo carrito con todos los items del pedido
//     const newCart = order.items.map((item) => ({
//       id: item.id,
//       name: item.name,
//       img: item.img || item.imgUrl || "", // según cómo lo tengas
//       price: item.price,
//       stock: item.stock ?? 0,
//       quantity: item.quantity,
//       brand: item.brand || "",
//     }));

//     // 3) Setear todo el carrito de una sola vez (evita condiciones de carrera)
//     setCartItems(newCart);
//     localStorage.setItem("cartItems", JSON.stringify(newCart));

//     // 4) Eliminar el pedido (igual que tu botón eliminar)
//     await handleDeleteOrder(order.id, order.items);

//     toast.success("Pedido cargado en carrito para edición.");
//   } catch (error) {
//     console.error("Error al editar pedido:", error);
//     toast.error("No se pudo editar el pedido.");
//   }
// };

// Traer pedidos dependiendo del usuario (corregido con useCallback)
const fetchOrders = useCallback(async () => {
  try {
    const allOrders = await getOrders2();
    if (userEmail === adminEmail) {
      setOrders(allOrders);
      setFilteredOrders(allOrders);
    } else if (userEmail) {
      const userOrders = allOrders.filter(order => order.vendedorEmail === userEmail);
      setOrders(userOrders);
      setFilteredOrders(userOrders);
    } else {
      setOrders([]);
      setFilteredOrders([]);
    }
  } catch (error) {
    console.error("Error al obtener los pedidos: ", error);
  }
}, [userEmail, adminEmail]); // Dependencias necesarias


  // Actualizar pedidos cuando cambia userEmail
useEffect(() => {
  if (userEmail) fetchOrders();
  else {
    setOrders([]);
    setFilteredOrders([]);
  }
}, [fetchOrders, userEmail]);


  // Obtener lista clientes única
  const fetchClients = useCallback(() => {
    const clientList = orders.map(order => order.client);
    setClients([...new Set(clientList)]);
  }, [orders]);

  useEffect(() => {
    if (orders.length > 0) {
      fetchClients();
    }
  }, [orders, fetchClients]);

  // Solo admin obtiene lista de vendedores para filtro
  useEffect(() => {
    if (userEmail === adminEmail && orders.length > 0) {
      const uniqueVendedores = [...new Set(orders.map(o => o.vendedorName))];
      setVendedores(uniqueVendedores);
    } else {
      setVendedores([]);
    }
  }, [orders, userEmail]);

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
    return isValid(parsedDate) ? parsedDate : null;
  };

  const adjustDateForTimezone = (dateString) => {
    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
    return date;
  };

  // Aplicar filtros (sin filtrar vendedor para usuarios normales)
  const applyFilters = useCallback(() => {
    let filtered = orders;

    if (userEmail === adminEmail) {
      if (vendedorFiltro && vendedorFiltro !== "") {
        filtered = filtered.filter(order => order.vendedorName === vendedorFiltro);
      }
    }
    // Usuarios normales ya tienen solo sus pedidos en orders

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
  filtered = filtered.filter(order => order.pagado === true);
} else if (paymentFilter === "pending") {
  filtered = filtered.filter(order => order.pagado === false);
} else if (paymentFilter === "half") {
  filtered = filtered.filter(order => order.pagado === "half");
}

    if (deliveryFilter === "delivered") {
      filtered = filtered.filter(order => order.entregado);
    } else if (deliveryFilter === "pending") {
      filtered = filtered.filter(order => !order.entregado);
    }
    
filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
setFilteredOrders(filtered);

const total = filtered.reduce((sum, order) => {
  if (order.pagado === true) return sum + order.total;
  if (order.pagado === "half") return sum + order.total / 2;
  return sum;
}, 0);


    setTotalRecaudado(total);
  }, [orders, selectedClient, startDate, endDate, paymentFilter, deliveryFilter, vendedorFiltro, userEmail]);

  useEffect(() => {
    applyFilters();
  }, [searchTerm, selectedClient, startDate, endDate, paymentFilter, deliveryFilter, vendedorFiltro, orders, applyFilters, userEmail]);

  const resetFilters = () => {
    setTimeout(() => {
      setSearchTerm("");
      setSelectedClient(null);
      setStartDate("");
      setEndDate("");
      setPaymentFilter("all");
      setDeliveryFilter("all");
      setFilteredOrders(orders);
      setTotalRecaudado(orders.reduce((sum, order) => sum + order.total, 0));

      // Solo admin puede limpiar filtro vendedor
      if (userEmail === adminEmail) {
        setVendedorFiltro("");
      }
      // Usuarios normales no hacen nada, filtro vendedor queda intacto
    }, 300);
  };

  const handleDeleteOrder = async (orderId, items) => {
  // Evitar doble clic
  if (deletingOrderIds.includes(orderId)) return;

  setDeletingOrderIds((prev) => [...prev, orderId]);

  try {
    for (const item of items) {
      const productRef = doc(db, "Products", item.id);
      const productSnap = await getDoc(productRef);

      if (productSnap.exists()) {
        const productData = productSnap.data();
        const updatedStock = productData.stock + item.quantity;
        await updateProduct(item.id, { stock: updatedStock });
      }
    }

    const orderRef = doc(db, "Orders", orderId);
    await deleteDoc(orderRef);

    setOrders((prev) => prev.filter((order) => order.id !== orderId));
    setFilteredOrders((prev) => prev.filter((order) => order.id !== orderId));

    toast.success("Pedido eliminado y stock actualizado correctamente.");
  } catch (error) {
    console.error("Error al eliminar el pedido:", error);
    toast.error("Hubo un error al eliminar el pedido.");
  } finally {
    // Liberar botón
    setDeletingOrderIds((prev) => prev.filter((id) => id !== orderId));
  }
};

  // const handleDeleteOrder = async (orderId, items) => {

  //   try {
  //     for (const item of items) {
  //       const productRef = doc(db, "Products", item.id);
  //       const productSnap = await getDoc(productRef);

  //       if (productSnap.exists()) {
  //         const productData = productSnap.data();
  //         const updatedStock = productData.stock + item.quantity;
  //         await updateProduct(item.id, { stock: updatedStock });
  //       } else {
  //         console.error(`Producto con ID ${item.id} no encontrado.`);
  //       }
  //     }

  //     const orderRef = doc(db, "Orders", orderId);
  //     await deleteDoc(orderRef);

  //     setOrders(orders.filter(order => order.id !== orderId));
  //     setFilteredOrders(filteredOrders.filter(order => order.id !== orderId));

  //     alert("Pedido eliminado y stock actualizado correctamente.");
  //   } catch (error) {
  //     console.error("Error al eliminar el pedido:", error);
  //     alert("Hubo un error al eliminar el pedido.");
  //   }
  // };

  const updateOrderStatusHandler = async (orderId, field, value) => {
    await updateOrderStatus(orderId, { [field]: value });
const updatedOrders = orders.map(order =>
  order.id === orderId ? { ...order, [field]: value } : order
);
setOrders(updatedOrders);
setFilteredOrders(updatedOrders);
alert("Cambio realizado con éxito.");
  };

  // const centerText = (doc, text, yPosition) => {
  //   const pageWidth = doc.internal.pageSize.width;
  //   const textWidth = doc.getStringUnitWidth(text) * doc.internal.getFontSize() / doc.internal.scaleFactor;
  //   const x = (pageWidth - textWidth) / 2;
  //   doc.text(text, x, yPosition);
  // };

  // const centerImage = (doc, image, width, height, yPosition) => {
  //   const pageWidth = doc.internal.pageSize.width;
  //   const x = (pageWidth - width) / 2;
  //   doc.addImage(image, "JPEG", x, yPosition, width, height);
  // };

const generatePDF = (order) => {
  try {
    const doc = new jsPDF("p", "mm", "a4"); // A4 vertical
    const margin = 10;
    let y = 25;

    // --- Logo y fecha ---
    const logoWidth = 25;
    const logoHeight = 20;
    try {
      doc.addImage(imagedg, "JPEG", margin, y - 15, logoWidth, logoHeight);
    } catch (e) {
      console.warn("No se pudo cargar el logo:", e);
    }

    doc.setFontSize(10);
    doc.text(
      `Fecha: ${format(adjustDateForTimezone(order.date), "dd/MM/yyyy")}`,
      160,
      15
    );

    // --- Cliente y número de pedido ---
    y += 10;
    doc.setFontSize(12);
    doc.text(`Cliente: ${order.client}`, margin, y);
    doc.text(`Pedido Nº: ${order.number || order.id}`, 160, y);

    // --- Separador ---
    y += 5;
    doc.setLineWidth(0.3);
    doc.line(margin, y, 200, y);

    // --- Encabezado de tabla ---
    y += 8;
    doc.setFontSize(11);
    doc.text("Cant.", margin, y);
    doc.text("Producto", margin + 20, y);
    doc.text("P. Unit.", 135, y);
    doc.text("Subtotal", 170, y);

    y += 2;
    doc.line(margin, y, 200, y);
    y += 8;
    doc.setFontSize(10);

    // --- Filas de productos ---
    order.items.forEach((item) => {
      const price = Number(item.price) || 0;
const subtotal = (price * item.quantity).toFixed(2);


      // Salto de página si se excede el límite
      if (y > 270) {
        doc.addPage();
        y = 20;
        doc.setFontSize(11);
        doc.text("Cant.", margin, y);
        doc.text("Producto", margin + 20, y);
        doc.text("P. Unit.", 135, y);
        doc.text("Subtotal", 170, y);
        y += 2;
        doc.line(margin, y, 200, y);
        y += 8;
        doc.setFontSize(10);
      }

      const productName =
        item.name.length > 35 ? item.name.substring(0, 35) + "..." : item.name;

      doc.text(String(item.quantity), margin, y);
      doc.text(productName, margin + 20, y);
      doc.text(`$${price.toFixed(2)}`, 135, y);
      doc.text(`$${subtotal}`, 170, y);

      y += 7;
    });

    // --- Línea final y total ---
    y += 3;
    doc.line(margin, y, 200, y);
    y += 8;
    doc.setFontSize(12);
    doc.text(`TOTAL: $${order.total.toFixed(2)}`, 150, y);

    // --- Guardar PDF ---
    const safeClientName = order.client.replace(/[^\w\s]/gi, "_");
    doc.save(`pedido_${safeClientName}_${order.date}.pdf`);
  } catch (error) {
    console.error("Error al generar PDF:", error);
    alert("No se pudo generar el PDF. Revisa la consola para más detalles.");
  }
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
            {clients
              .filter(client => client.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((client, index) => (
                <li
                  key={index}
                  className="list-group-item"
                  onClick={() => filterOrdersByClient(client)}
                  style={{ cursor: "pointer" }}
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

      {/* FILTRO VENDEDOR SOLO PARA ADMIN */}
      {userEmail === adminEmail && (
        <div className="mb-3">
          <label>Filtrar por vendedor:</label>
          <select
            className="form-control"
            value={vendedorFiltro}
            onChange={(e) => setVendedorFiltro(e.target.value)}
          >
            <option value="">Todos</option>
            {vendedores.filter(vendedor => vendedor && vendedor.trim() !== "")
            .map((vendedor, i) => (
              <option key={i} value={vendedor}>
                {vendedor}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="mb-3">
        <button className="btn btn-secondary" onClick={resetFilters}>
          Todos
        </button>
      </div>

      <br />
      <h4 className="text-center mb-4">Total Recaudado: ${totalRecaudado}</h4>

      {filteredOrders.length === 0 ? (
  <p className="text-center">No hay pedidos guardados para este cliente o fecha.</p>
) : (
  <div className="row">
    {currentOrders.map((order) => (
      <div key={order.id} className="col-12 col-md-6">
        <div className="card mb-4 order-card">
          <div className="card-body">
            <p className="card-title">pedido: #{order.number}</p>
            <h4 className="card-title">{order.client}</h4>
            <h6 className="card-title">{order.vendedorName}</h6>
            <p className="card-subtitle mb-2 text-muted">
              Fecha: <td>{format(adjustDateForTimezone(order.date), "dd/MM/yyyy")}</td>
            </p>
            <p>
              <strong>Total: </strong>${order.total}
            </p>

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
            <br />

            <div className="d-flex justify-content-between mb-3">
              <button
                className={`btn ${
                  order.pagado === true
                    ? "btn-success"
                    : order.pagado === "half"
                    ? "btn-info"
                    : "btn-warning"
                } btn-sm mx-2`}
                onClick={() => {
                  const nextState =
                    order.pagado === false ? "half" : order.pagado === "half" ? true : false;
                  updateOrderStatusHandler(order.id, "pagado", nextState);
                }}
              >
                {order.pagado === true
                  ? "Cobro Realizado"
                  : order.pagado === "half"
                  ? "Cobro 50%"
                  : "Cobro Pendiente"}
              </button>

              <button
                className={`btn ${order.entregado ? "btn-success" : "btn-warning"} btn-sm mx-2`}
                onClick={() => updateOrderStatusHandler(order.id, "entregado", !order.entregado)}
              >
                {order.entregado ? "Entrega Realizada" : "Entrega Pendiente"}
              </button>
            </div>

            <div className="d-flex justify-content-center mb-3">
              <button className="btn btn-primary" onClick={() => generatePDF(order)}>
                Descargar PDF
              </button>
            </div>

<div className="d-flex justify-content-center mb-3">
  <button
    className="btn btn-danger btn-sm mx-2"
    disabled={deletingOrderIds.includes(order.id)}
    onClick={() => handleDeleteOrder(order.id, order.items)}
  >
    {deletingOrderIds.includes(order.id) ? "Eliminando..." : "Eliminar Pedido"}
  </button>

  <button
    className="btn btn-warning btn-sm mx-2"
    disabled={editingOrderIds.includes(order.id)}
    onClick={() => handleEditOrder(order)}
  >
    {editingOrderIds.includes(order.id) ? "Cargando..." : "Editar"}
  </button>
</div>

            {/* <div className="d-flex justify-content-center mb-3">
              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteOrder(order.id, order.items)}>
                Eliminar Pedido
              </button>
              <button className="btn btn-warning btn-sm" onClick={() => handleEditOrder(order)}>
                Editar
              </button>
            </div> */}
          </div>
        </div>
      </div>
    ))}
  </div>
)}



      <div className="d-flex justify-content-center mt-4">
  <nav>
    <ul className="pagination">
      <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
        <button className="page-link" onClick={() => goToPage(currentPage - 1)}>
          Anterior
        </button>
      </li>

      {Array.from({ length: totalPages }, (_, i) => (
        <li
          key={i}
          className={`page-item ${currentPage === i + 1 ? "active" : ""}`}
        >
          <button className="page-link" onClick={() => goToPage(i + 1)}>
            {i + 1}
          </button>
        </li>
      ))}

      <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
        <button className="page-link" onClick={() => goToPage(currentPage + 1)}>
          Siguiente
        </button>
      </li>
    </ul>
  </nav>
</div>
    </div>
  );
};

export default OrdersList;
