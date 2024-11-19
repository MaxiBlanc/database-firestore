import Cart from "./components/Cart";
import { ProductList } from "./components/ProductList";
import { ProductForm } from "./components/ProductForm";
import OrdersList from "./components/OrdersList"; // Importa el nuevo componente de pedidos
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import { useState } from "react";
import AddClientForm from "./components/AddClientForm"; // Asegúrate de importar el nuevo componente
import OrdersPage from "./components/OrdersPage"; // Asegúrate de que la ruta sea correcta
import OrderDetailsPage from "./components/OrderDetailPage";

function App() {
  const [filterBrand, setFilterBrand] = useState("");

  const handleFilterChange = (brand) => {
    setFilterBrand(brand);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout onFilterChange={handleFilterChange} />}>
          <Route path="/" element={<ProductList filterBrand={filterBrand} />} />
          <Route path="add" element={<ProductForm />} />
          <Route path="edit/:id" element={<ProductForm />} />
          <Route path="cart" element={<Cart />} />
          <Route path="orders" element={<OrdersList />} /> {/* Nueva ruta para pedidos */}
          <Route path="orderspage" element={<OrdersPage />} /> {/* Nueva ruta para pedidos */}
          <Route path="/order/:orderId" element={<OrderDetailsPage/>} /> {/* Ruta de detalle de pedido */}
          <Route path="add-client" element={<AddClientForm />} />
          <Route path="*" element={<h1>Not Found</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
