import React, { useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import { toast } from "react-toastify";

export default function TopSellingProducts() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [result, setResult] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!startDate || !endDate) {
      toast.error("Por favor, selecciona ambas fechas.");
      return;
    }
    setLoading(true);
    setResult([]); // Limpiar resultados anteriores

    try {
      // 1. Creamos una consulta que filtra por fecha DIRECTAMENTE en Firestore.
      // Esto es mucho más eficiente.
      const ordersQuery = query(
        collection(db, "Orders"),
        where("date", ">=", startDate),
        where("date", "<=", endDate)
      );

      // 2. Ejecutamos la consulta eficiente.
      const snapshot = await getDocs(ordersQuery);

      if (snapshot.empty) {
        toast.info("No se encontraron pedidos en el rango de fechas seleccionado.");
        setLoading(false);
        return;
      }
      
      const productMap = {};

      // 3. Procesamos SÓLO los pedidos que nos devolvió Firestore.
      snapshot.forEach((doc) => {
        const order = doc.data();
        order.items?.forEach((prod) => {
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
      toast.error("Ocurrió un error al buscar los productos.");
      // NOTA: Si ves un error sobre un 'índice' en la consola, Firestore te dará un link para crearlo.
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="text-center mb-4">Productos más vendidos por fecha</h3>
      <div className="row justify-content-center">
        <div className="col-12 col-sm-4 mb-3">
          <label>Fecha desde:</label>
          <input
            type="date"
            className="form-control"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="col-12 col-sm-4 mb-3">
          <label>Fecha hasta:</label>
          <input
            type="date"
            className="form-control"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <div className="col-12 col-sm-2 mb-3 d-flex align-items-end">
          <button className="btn btn-primary w-100" onClick={handleSearch} disabled={loading}>
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </div>
      </div>

      {loading && <p className="text-center mt-4">Cargando...</p>}

      {!loading && result.length > 0 && (
        <div className="mt-4">
          <h5>Resultados:</h5>
          <ul className="list-group">
            {result.map((item, index) => (
              <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                <span>{index + 1}. {item.name}</span>
                <span className="badge bg-primary rounded-pill">{item.qty}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}