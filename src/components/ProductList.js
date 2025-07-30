import React, { useState, useEffect } from "react";
import { getProducts, getBrands } from "../firebase/api";
import { ProductCard } from "./ProductCard";
import "./ProductList.css";


export const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState(null); // null al inicio
  const [searchTerm, setSearchTerm] = useState(""); // Nuevo estado para búsqueda

  const fetchData = async () => {
    const productSnapshot = await getProducts();
    const brandSnapshot = await getBrands(); // suponemos que tenés esto en tu api

    const productDocs = [];
    productSnapshot.forEach((doc) =>
      productDocs.push({ ...doc.data(), id: doc.id })
    );
    setProducts(productDocs);

    const brandDocs = [];
    brandSnapshot.forEach((doc) =>
      brandDocs.push({ ...doc.data(), id: doc.id })
    );
    setBrands(brandDocs);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBrandClick = (brandName) => {
    setSelectedBrand(brandName.toLowerCase());
    setSearchTerm(""); // limpio la búsqueda cuando cambio de marca
  };

  const handleBack = () => {
    setSelectedBrand(null);
    setSearchTerm("");
  };

  // Filtrar productos por marca y luego por búsqueda en nombre
  const filteredProducts =
    selectedBrand === null
      ? []
      : products
          .filter(
            (product) =>
              product.brand?.toLowerCase() === selectedBrand.toLowerCase()
          )
          .filter((product) =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase())
          );

  return (
    <div className="container py-4">
      {selectedBrand === null ? (
        <>
          <h3 className="text-center mb-4">Seleccioná una marca</h3>
          <div className="row justify-content-center">
            {brands.map((brand) => (
              <div
                key={brand.id}
                className="col-md-3 d-flex justify-content-center mb-4"
                onClick={() => handleBrandClick(brand.name)}
                style={{ cursor: "pointer" }}
              >
                <div
  className="card text-center shadow-sm"
  style={{ width: "12rem" }}
>
  <div className="brand-img-container">
    <img
      src={brand.image}
      alt={brand.name}
      className="brand-img"
    />
  </div>
  <div className="card-body">
    <h6 className="card-title">{brand.name}</h6>
  </div>
</div>

              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <button
            className="btn btn-outline-secondary mb-3"
            onClick={handleBack}
          >
            ← Volver a marcas
          </button>

          {/* Barra buscadora */}
          <input
            type="text"
            className="form-control mb-3"
            placeholder="Buscar producto por nombre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <h4 className="text-center mb-4">Productos de {selectedBrand}</h4>
          <div className="row justify-content-center">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div
                  className="col-md-4 d-flex justify-content-center mb-4"
                  key={product.id}
                >
                  <ProductCard product={product} />
                </div>
              ))
            ) : (
              <p className="text-center">No se encontraron productos.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};
