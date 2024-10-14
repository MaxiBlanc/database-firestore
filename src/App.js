import { ProductList } from "./components/ProductList";
import { ProductForm } from "./components/ProductForm";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";

function App() { 
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route path="/" element={<ProductList />} />
          <Route path="add" element={<ProductForm />} />
          <Route path="edit/:id" element={<ProductForm />} />
          <Route path="*" element={<h1>Not Found</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;