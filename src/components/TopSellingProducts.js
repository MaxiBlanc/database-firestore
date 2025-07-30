import { useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";

export default function TopSellingProducts() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [result, setResult] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!startDate || !endDate) {
      alert("Seleccioná ambas fechas");
      return;
    }
    setLoading(true);
    try {
        const snapshot = await getDocs(collection(db, "Orders"));
        const filteredOrders = [];
        
        snapshot.forEach((doc) => {
            const data = doc.data();
            
        const orderDate = data.date;
        const from = startDate;
        const to = endDate;
        const isInRange = orderDate >= from && orderDate <= to;

        console.log("orderDate:", orderDate, "from:", from, "to:", to, "isInRange:", isInRange);

        if (isInRange) {
          filteredOrders.push(data);
        }
      });

      console.log("Filtered orders:", filteredOrders);

      const productMap = {};

      filteredOrders.forEach((order) => {
        order.items.forEach((prod) => {
          const name = prod.name;
          const qty = prod.quantity;
          productMap[name] = (productMap[name] || 0) + qty;
        });
      });

      const sorted = Object.entries(productMap)
        .sort((a, b) => b[1] - a[1])
        .map(([name, qty]) => ({ name, qty }));

      setResult(sorted);
    } catch (error) {
      console.error("Error al buscar productos:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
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

        <div className="col-12 col-sm-3 mb-3 d-flex align-items-end">
          <button className="btn btn-primary w-100" onClick={handleSearch}>
            Buscar
          </button>
        </div>
      </div>

      {loading ? (
        <p>Cargando...</p>
      ) : (
        result.length > 0 && (
          <div className="mt-4">
            <h5>Productos más vendidos:</h5>
            <ul className="list-group">
              {result.map((item, index) => (
                <li key={index} className="list-group-item d-flex justify-content-between">
                  <span>{item.name}</span>
                  <span>{item.qty}</span>
                </li>
              ))}
            </ul>
          </div>
        )
      )}
    </div>
  );
}
