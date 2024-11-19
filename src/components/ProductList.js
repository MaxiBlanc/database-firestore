import React, { useState, useEffect } from "react";
import { getProducts } from "../firebase/api"; // Asegúrate de que esta ruta sea correcta
import { ProductCard } from "./ProductCard";

export const ProductList = ({ filterBrand, onFilterChange }) => { // Añadido onFilterChange como prop
  const [products, setProducts] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState("todos");

  const getProduct = async () => {
    const querySnapshot = await getProducts();
    const docs = [];
    querySnapshot.forEach((doc) => {
      docs.push({ ...doc.data(), id: doc.id });
    });
    setProducts(docs);
  };

  useEffect(() => {
    getProduct();
  }, []);

  const handleBrandChange = (e) => {
    const brand = e.target.value;
    setSelectedBrand(brand);
    if (onFilterChange) {
      onFilterChange(brand); // Llama a onFilterChange para filtrar
    }
  };

  const filteredProducts =
    selectedBrand && selectedBrand !== "todos"
      ? products.filter((product) => product.brand === selectedBrand)
      : products; // Si se selecciona "todos", muestra todos los productos

      const sortedProducts = filteredProducts.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
  return (
    <>
      <div className="d-flex justify-content-center mb-3">
        <select
          name="brand"
          className="form-select mb-3 text-bg-primary bg-opacity-75"
          value={selectedBrand}
          style={{ width: "200px" }}
          onChange={handleBrandChange}
        >
          <option value="todos">Todos</option>
          <option value="marca-a">Marca A</option>
          <option value="marca-b">Marca B</option>
          <option value="marca-c">Marca C</option>
          <option value="marca-d">Marca D</option>
          <option value="marca-e">Marca E</option>
        </select>
      </div>
      <div className="container" style={{ maxWidth: "1200px", margin: "0 auto" }}>
  <div className="row justify-content-center">
    {filteredProducts.map((product) => (
      <div className="col-md-4 d-flex justify-content-center mb-4" key={product.id}>
        <ProductCard key={product.id} product={product} />
      </div>
    ))}
  </div>
</div>

    </>
  );
};
