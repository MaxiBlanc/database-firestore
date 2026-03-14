import React, { useState, useEffect } from "react";
import { ProductCard } from "./ProductCard";
import { db, auth } from "../firebase/config"; // Importamos auth
import { useAuthState } from "react-firebase-hooks/auth"; // Importamos el hook para el usuario
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import "./ProductList.css";

export const ProductList = () => {
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  
  // 1. Obtenemos el usuario actual en tiempo real
  const [user] = useAuthState(auth);

  // 2. Creamos una variable simple para saber si es admin o no
  const isAdmin = user?.email === process.env.REACT_APP_ADMIN_EMAIL;;

  useEffect(() => {
    setLoading(true);
    const brandsQuery = query(collection(db, "brands"), orderBy("name", "asc"));
    const unsubscribe = onSnapshot(brandsQuery, (snapshot) => {
      const brandDocs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setBrands(brandDocs);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching brands:", error);
      setLoading(false);
    });
    
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!selectedBrand) {
      setProducts([]);
      return;
    }

    setLoading(true);
    const productsQuery = query(
      collection(db, "Products"), 
      where("brand", "==", selectedBrand),
      orderBy("name", "asc")
    );
    
    const unsubscribe = onSnapshot(productsQuery, (snapshot) => {
      const productDocs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setProducts(productDocs);
      setLoading(false);
    }, (error) => {
      console.error(`Error fetching products for brand ${selectedBrand}:`, error);
      setLoading(false);
    });
    
    return () => unsubscribe();
  }, [selectedBrand]);

  const handleBrandClick = (brandName) => {
    setSelectedBrand(brandName);
    setSearchTerm("");
  };

  const handleBack = () => {
    setSelectedBrand(null);
    setSearchTerm("");
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container py-4">
      {loading && <p className="text-center">Cargando...</p>}
      
      {!loading && selectedBrand === null && (
        <>
          <h3 className="text-center mb-4">Selecciona una marca</h3>
          <div className="row justify-content-center">
            {brands.map((brand) => (
              <div key={brand.id} className="col-6 col-md-4 col-lg-3 d-flex justify-content-center mb-4"
                onClick={() => handleBrandClick(brand.name)}
                style={{ cursor: "pointer" }}>
                <div className="card text-center shadow-sm" style={{ width: "12rem" }}>
                  <div className="brand-img-container">
                    <img src={brand.image || "https://placehold.co/150x100/eeeeee/31343c?text=Sin+Imagen"}
                      alt={brand.name} className="brand-img" />
                  </div>
                  <div className="card-body">
                    <h6 className="card-title">{brand.name}</h6>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {!loading && selectedBrand !== null && (
        <>
          <button className="btn btn-outline-secondary mb-3" onClick={handleBack}>
            ← Volver a marcas
          </button>

          <input type="text" className="form-control mb-3"
            placeholder={`Buscar en ${selectedBrand}...`}
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />

          <h4 className="text-center mb-4">Productos de {selectedBrand}</h4>
          <div className="row justify-content-center">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div className="col-md-4 d-flex justify-content-center mb-4" key={product.id}>
                  {/* 3. Pasamos la variable 'isAdmin' a cada tarjeta de producto */}
                  <ProductCard product={product} isAdmin={isAdmin} />
                </div>
              ))
            ) : (
              <p className="text-center">No se encontraron productos para esta marca.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};
