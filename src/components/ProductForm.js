import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { saveProduct, getProduct, updateProduct } from "../firebase/api";
import { useParams, useNavigate } from "react-router-dom";

const initialState = {
  name: "",
  stock: 0,
  img: "",
  price: 0,
  brand: "",
  password: "" // Nueva propiedad para la contraseña
};

export const ProductForm = (props) => {
  const [Product, setProduct] = useState(initialState);
  const params = useParams();
  const navigate = useNavigate();

  const handleInputChange = ({ target: { name, value } }) =>
    setProduct({ ...Product, [name]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Verificar si el campo de imagen está vacío
    if (!Product.img) {
      setProduct((prevState) => ({
        ...prevState,
        img: "https://hipernova.mx/wp-content/uploads/2023/02/COMO-VENDER-UN-PRODUCTO-HIPERNOVA1.png",
      }));
    }

    try {
      // Crear una copia de Product sin la propiedad password
      const productData = { ...Product };
      delete productData.password;

      if (!params.id) {
        await saveProduct(productData);
        toast("Nuevo producto agregado", { type: "success" });
      } else {
        await updateProduct(params.id, productData);
        toast("Producto actualizado", { type: "success" });
      }

      // Limpiar el formulario
      setProduct(initialState);
      navigate("/");
    } catch (error) {
      console.error("Error al guardar el producto:", error);
      toast("Error al guardar el producto", { type: "error" });
    }
  };

  const getProductById = async (id) => {
    try {
      const doc = await getProduct(id);
      setProduct({ ...doc.data(), password: "" }); // Resetea el campo de contraseña al cargar
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (params.id) {
      getProductById(params.id);
    }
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

        <label htmlFor="img">Ingrese un URL de imagen:</label>
        <div className="input-group">
          <div className="input-group-text bg-dark">
            <i className="material-icons">insert_link</i>
          </div>
          <input
            type="text"
            className="form-control mb-3"
            placeholder="Ingrese URL de imagen"
            name="img"
            value={Product.img}
            onChange={handleInputChange}
          />
        </div>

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
          <option value="marca-a">Marca A</option>
          <option value="marca-b">Marca B</option>
          <option value="marca-c">Marca C</option>
          <option value="marca-d">Marca D</option>
          <option value="marca-e">Marca E</option>
        </select>

        {/* Campo de contraseña */}
        <label htmlFor="password">Contraseña:</label>
        <div className="input-group">
          <div className="input-group-text bg-dark">
            <i className="material-icons">lock</i>
          </div>
          <input
            type="password"
            value={Product.password}
            name="password"
            placeholder="Ingrese la contraseña"
            className="form-control mb-3"
            onChange={handleInputChange}
          />
        </div>
        <br></br>
        <button
          className="btn btn-primary btn-block"
          disabled={
            !Product.name ||
            !Product.stock ||
            !Product.price ||
            !Product.brand ||
            Product.password !== "1015" // Verificación de contraseña
          }
        >
          {params.id ? "Actualizar" : "Guardar"}
        </button>
      </form>
    </div>
  );
};
