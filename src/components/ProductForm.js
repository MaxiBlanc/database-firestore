import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { saveProduct, getProduct, updateProduct } from "../firebase/api";
import { useParams, useNavigate } from "react-router-dom";
import { getDocs, collection } from "firebase/firestore";
import { db } from "../firebase/config";

const initialState = {
  name: "",
  stock: 0,
  img: "",
  price: 0,
  brand: ""
};

export const ProductForm = () => {
  const [Product, setProduct] = useState(initialState);
  const [uploading, setUploading] = useState(false);
  const [brands, setBrands] = useState([]);
  const params = useParams();
  const navigate = useNavigate();

  const handleInputChange = ({ target: { name, value } }) =>
    setProduct({ ...Product, [name]: value });

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "database");

    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/da1vmx0yr/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );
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

    if (!Product.img) {
      setProduct((prevState) => ({
        ...prevState,
        img:
          "https://hipernova.mx/wp-content/uploads/2023/02/COMO-VENDER-UN-PRODUCTO-HIPERNOVA1.png",
      }));
    }

    try {
      const productData = { ...Product };

      if (!params.id) {
        await saveProduct(productData);
        toast.success("Nuevo producto agregado");
      } else {
        await updateProduct(params.id, productData);
        toast.success("Producto actualizado");
      }

      setProduct(initialState);
      navigate("/");
    } catch (error) {
      console.error("Error al guardar el producto:", error);
      toast.error("Error al guardar el producto");
    }
  };

  const getProductById = async (id) => {
    try {
      const doc = await getProduct(id);
      setProduct({ ...doc.data() });
    } catch (error) {
      console.error(error);
    }
  };

  const fetchBrands = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "brands"));
      const brandList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBrands(brandList);
    } catch (error) {
      console.error("Error al obtener las marcas:", error);
      toast.error("No se pudieron cargar las marcas");
    }
  };

  useEffect(() => {
    if (params.id) getProductById(params.id);
    fetchBrands();
  }, [params.id]);

  return (
    <div className="col-md-4 offset-md-4">
      <form onSubmit={handleSubmit} className="card card-body bg-secondary">
        <label htmlFor="name">Nombre del Producto:</label>
        <div className="input-group">
          <div className="input-group-text bg-dark">
            <i className="material-icons">create</i>
          </div>
          <input
            type="text"
            value={Product.name}
            name="name"
            placeholder="Nombre del Producto"
            className="form-control mb-3"
            onChange={handleInputChange}
          />
        </div>

        <label htmlFor="stock">Stock del Producto:</label>
        <div className="input-group">
          <div className="input-group-text bg-dark">
            <i className="material-icons">create</i>
          </div>
          <input
            type="number"
            value={Product.stock}
            name="stock"
            placeholder="Stock del Producto"
            className="form-control mb-3"
            onChange={handleInputChange}
          />
        </div>

        <label htmlFor="imageUpload">Subir imagen desde tu computadora:</label>
        <input
          type="file"
          id="imageUpload"
          accept="image/*"
          className="form-control mb-3"
          onChange={handleImageUpload}
          disabled={uploading}
        />
        {uploading && <p>Subiendo imagen...</p>}

        {Product.img && (
          <div className="mb-3 text-center">
            <img
              src={Product.img}
              alt="Imagen del producto"
              style={{ maxWidth: "250px", maxHeight: "250px" }}
            />
          </div>
        )}

        <label htmlFor="price">Precio del Producto:</label>
        <div className="input-group">
          <div className="input-group-text bg-dark">
            <i className="material-icons">attach_money</i>
          </div>
          <input
            type="number"
            value={Product.price}
            name="price"
            placeholder="Precio del Producto"
            className="form-control mb-3"
            onChange={handleInputChange}
          />
        </div>

        <label htmlFor="brand">Selecciona una marca:</label>
        <select
          name="brand"
          value={Product.brand}
          className="form-select mb-3"
          onChange={handleInputChange}
        >
          <option value="">Selecciona una marca</option>
          {brands.map((b) => (
            <option key={b.id} value={b.name}>
              {b.name}
            </option>
          ))}
        </select>

        <br />
        <button
          className="btn btn-primary btn-block"
          disabled={
            !Product.name ||
            !Product.stock ||
            !Product.price ||
            !Product.brand
          }
        >
          {params.id ? "Actualizar" : "Guardar"}
        </button>
      </form>
    </div>
  );
};
