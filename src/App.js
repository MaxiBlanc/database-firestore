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
import Login from "./components/Login";
import Register from "./components/Register";
import AddBrand from "./components/AddBrand";
import MasVendidos from "./components/TopSellingProducts";
import { PrivateRoute } from "./routes/PrivateRoute";
import RoleRoute from "./routes/RoleRoute";
import { AuthRedirect } from "./routes/AuthRedirect";

function App() {
  const [filterBrand, setFilterBrand] = useState("");

  const handleFilterChange = (brand) => {
    setFilterBrand(brand);
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas SOLO si no estás logueado */}
        <Route
          path="/login"
          element={
            <AuthRedirect>
              <Login />
            </AuthRedirect>
          }
        />
        <Route
          path="/register"
          element={
            <AuthRedirect>
              <Register />
            </AuthRedirect>
          }
        />

        {/* Rutas protegidas con Navbar */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout onFilterChange={handleFilterChange} />
            </PrivateRoute>
          }
        >
          <Route index element={<ProductList filterBrand={filterBrand} />} />
          <Route path="add" element={<ProductForm />} />
          <Route path="edit/:id" element={<ProductForm />} />
          <Route path="cart" element={<Cart />} />
          <Route path="orders" element={<OrdersList />} />
          <Route path="order/:orderId" element={<OrderDetailsPage />} />
          <Route path="add-client" element={<AddClientForm />} />
          <Route path="add-brand" element={<AddBrand />} />

          {/* Solo ADMIN puede entrar */}
          <Route
            path="mas-vendidos"
            element={
              <RoleRoute allowAdminOnly={true}>
                <MasVendidos />
              </RoleRoute>
            }
          />
          <Route
            path="orderspage"
            element={
              <RoleRoute allowAdminOnly={true}>
                <OrdersPage />
                </RoleRoute>
            }
          />

          {/* Catch all */}
          <Route path="*" element={<h1>Not Found</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
