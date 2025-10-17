import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase/config";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  onSnapshot, // Para tiempo real
  query,
  orderBy,
  serverTimestamp, // Para la fecha de creación/actualización
} from "firebase/firestore";

const initialState = {
  name: "",
  stock: 0,
  img: "",
  price: 0,
  brand: "",
};

export const ProductForm = () => {
  const [product, setProduct] = useState(initialState);
  const [uploading, setUploading] = useState(false);
  const [brands, setBrands] = useState([]);
  const params = useParams();
  const navigate = useNavigate();

  const handleInputChange = ({ target: { name, value } }) => {
    // Convertimos a número si el campo es stock o price
    const parsedValue = (name === "stock" || name === "price") ? Number(value) : value;
    setProduct({ ...product, [name]: parsedValue });
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "database");

    try {
      const res = await fetch("https://api.cloudinary.com/v1_1/da1vmx0yr/image/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setProduct((prev) => ({ ...prev, img: data.secure_url }));
      toast.success("Imagen subida correctamente");
    } catch (error) {
      console.error("Error subiendo la imagen:", error);
      toast.error("Error al subir la imagen");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones básicas
    if (!product.name || !product.brand || product.price <= 0 || product.stock < 0) {
        toast.error("Por favor, completa todos los campos correctamente.");
        return;
    }

    try {
      const productData = {
        ...product,
        // Usar serverTimestamp es una buena práctica para tener fechas consistentes
        lastUpdated: serverTimestamp(),
      };

      if (!params.id) {
        await addDoc(collection(db, "Products"), {
            ...productData,
            createdAt: serverTimestamp()
        });
        toast.success("Nuevo producto agregado");
      } else {
        await updateDoc(doc(db, "Products", params.id), productData);
        toast.success("Producto actualizado");
      }
      navigate("/"); // Volver a la lista de productos
    } catch (error) {
      console.error("Error al guardar el producto:", error);
      toast.error("Error al guardar el producto");
    }
  };

  // --- EFECTOS OPTIMIZADOS CON ONSNAPSHOT ---

  // 1. Efecto para obtener las marcas en tiempo real
  useEffect(() => {
    const q = query(collection(db, "brands"), orderBy("name", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const brandList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBrands(brandList);
    }, (error) => {
        console.error("Error al obtener las marcas:", error);
        toast.error("No se pudieron cargar las marcas");
    });
    
    return () => unsubscribe(); // Limpieza del listener
  }, []);

  // 2. Efecto para obtener el producto a editar en tiempo real
  useEffect(() => {
    if (params.id) {
      const docRef = doc(db, "Products", params.id);
      const unsubscribe = onSnapshot(docRef, (doc) => {
        if (doc.exists()) {
          setProduct({ ...doc.data() });
        } else {
          toast.error("El producto que intentas editar no existe.");
          navigate("/");
        }
      });
      return () => unsubscribe(); // Limpieza del listener
    } else {
        setProduct(initialState); // Resetea el form si no hay ID
    }
  }, [params.id, navigate]);

  return (
    <div className="col-md-4 offset-md-4">
      <form onSubmit={handleSubmit} className="card card-body bg-secondary">
        <h4 className="text-center">{params.id ? "Editar Producto" : "Nuevo Producto"}</h4>
        
        <label htmlFor="name">Nombre:</label>
        <input type="text" value={product.name} name="name" placeholder="Nombre del Producto"
          className="form-control mb-3" onChange={handleInputChange} />
        
        <label htmlFor="stock">Stock:</label>
        <input type="number" value={product.stock} name="stock" placeholder="Stock"
          className="form-control mb-3" onChange={handleInputChange} />
        
        <label htmlFor="price">Precio:</label>
        <input type="number" step="0.01" value={product.price} name="price" placeholder="Precio"
          className="form-control mb-3" onChange={handleInputChange} />
          
        <label htmlFor="brand">Marca:</label>
        <select name="brand" value={product.brand} className="form-select mb-3" onChange={handleInputChange}>
          <option value="">Selecciona una marca</option>
          {brands.map((b) => (<option key={b.id} value={b.name}>{b.name}</option>))}
        </select>

        <label htmlFor="imageUpload">Imagen:</label>
        <input type="file" id="imageUpload" accept="image/*" className="form-control mb-3"
          onChange={handleImageUpload} disabled={uploading} />
          
        {uploading && <p className="text-center">Subiendo...</p>}
        {product.img && (
          <div className="mb-3 text-center">
            <img src={product.img} alt="Preview" style={{ maxWidth: "100%", borderRadius: '8px' }} />
          </div>
        )}

        <button className="btn btn-primary btn-block" disabled={uploading}>
          {params.id ? "Actualizar" : "Guardar"}
        </button>
      </form>
    </div>
  );
};
