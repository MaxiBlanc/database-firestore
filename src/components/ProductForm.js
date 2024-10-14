import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { saveProduct, getProduct, updateProduct } from "../firebase/api";
import { useParams, useNavigate } from "react-router-dom";

const initialState = {
  url: "",
  name: "",
  stock: 0,
  img: "",
};
export const ProductForm = (props) => {
  const [Product, setProduct] = useState(initialState);
  const params = useParams();
  const navigate = useNavigate();

  const handleInputChange = ({ target: { name, value } }) =>
    setProduct({ ...Product, [name]: value });

  // const validURL = (str) => {
  //   var pattern = new RegExp(
  //     "^(https?:\\/\\/)?" + // protocol
  //       "((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|" + // domain name
  //       "((\\d{1,3}\\.){3}\\d{1,3}))" + // OR ip (v4) address
  //       "(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*" + // port and path
  //       "(\\?[;&a-z\\d%_.~+=-]*)?" + // query string
  //       "(\\#[-a-z\\d_]*)?$",
  //     "i"
  //   ); // fragment locator
  //   return !!pattern.test(str);
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!params.id) {
      await saveProduct(Product);
      toast("New Link Added", {
        type: "success",
      });
    } else {
      await updateProduct(params.id, Product);
      toast("Updated", {
        type: "success",
      });
      
    }

    // Clean Form
    setProduct(initialState);
    navigate("/");
  };

  const getLinkById = async (id) => {
    try {
      const doc = await getProduct(id);
      setProduct({ ...doc.data() });
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (params.id) {
      getLinkById(params.id);
    }
  }, [params.id]);

  return (
    <div className="col-md-4 offset-md-4">
      <form onSubmit={handleSubmit} className="card card-body bg-secondary">
        {/*
        <label htmlFor="url">Paste your URL</label>
         <div className="input-group mb-3">
          <div className="input-group-text bg-dark">
            <i className="material-icons">insert_link</i>
          </div>
          <input
            type="text"
            className="form-control"
            placeholder="https://someurl.xyz"
            value={Product.url}
            name="url"
            onChange={handleInputChange}
          />
        </div> */}

        <label htmlFor="name">Product Name:</label>
        <div className="input-group">
          <div className="input-group-text bg-dark">
            <i className="material-icons">create</i>
          </div>
          <input
            type="text"
            value={Product.name}
            name="name"
            placeholder="Product Name"
            className="form-control mb-3"
            onChange={handleInputChange}
          />
        </div>

        <label htmlFor="stock">Product Stock:</label>
        <div className="input-group">
          <div className="input-group-text bg-dark">
            <i className="material-icons">create</i>
          </div>
          <input
            type="number"
            value={Product.stock}
            name="stock"
            placeholder="Product stock"
            className="form-control mb-3"
            onChange={handleInputChange}
          />
        </div>

<label htmlFor="img">Enter an image URL:</label>
<div className="input-group">

<div className="input-group-text bg-dark">
            <i className="material-icons">insert_link</i>
          </div>
<input
  type="text"
  className="form-control mb-3"
  placeholder="Enter image URL"
  name="img"
  value={Product.img}
  onChange={handleInputChange}
/>
  </div>

<br></br>
        <button
          className="btn btn-primary btn-block"
          disabled={!Product.stock || !Product.name}
        >
          {props.currentId === "" ? "Guardar" : "Agregar"}
        </button>
      </form>
    </div>
  );
};
