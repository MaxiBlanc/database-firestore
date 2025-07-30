import React, { useState, useEffect } from "react";
import axios from "axios";
import { db } from "../firebase/config";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

export default function AddBrand() {
  const [brandName, setBrandName] = useState("");
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [brands, setBrands] = useState([]);
  const [editingBrandId, setEditingBrandId] = useState(null);

  const fetchBrands = async () => {
    const snapshot = await getDocs(collection(db, "brands"));
    const brandsList = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setBrands(brandsList);
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleImageUpload = async () => {
    const data = new FormData();
    data.append("file", image);
    data.append("upload_preset", "database");
    data.append("cloud_name", "da1vmx0yr");

    const res = await axios.post(
      "https://api.cloudinary.com/v1_1/da1vmx0yr/image/upload",
      data
    );

    return res.data.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      let imageUrl = null;

      if (image) {
        imageUrl = await handleImageUpload();
      }

      if (editingBrandId) {
        const docRef = doc(db, "brands", editingBrandId);
        await updateDoc(docRef, {
          name: brandName,
          ...(imageUrl && { image: imageUrl }),
        });
        setEditingBrandId(null);
      } else {
        await addDoc(collection(db, "brands"), {
          name: brandName,
          image: imageUrl,
          createdAt: new Date(),
        });
      }

      setBrandName("");
      setImage(null);
      fetchBrands();
      alert("Marca guardada con éxito");
    } catch (err) {
      console.error("Error al guardar marca:", err);
      alert("Error al guardar marca");
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (brand) => {
    setBrandName(brand.name);
    setEditingBrandId(brand.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar esta marca?")) {
      await deleteDoc(doc(db, "brands", id));
      fetchBrands();
    }
  };

  return (
    <div className="container mt-5">
      <h2>{editingBrandId ? "Editar Marca" : "Agregar Marca"}</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Nombre de la marca:</label>
          <input
            type="text"
            className="form-control"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label>Imagen:</label>
          <input
            type="file"
            className="form-control"
            onChange={(e) => setImage(e.target.files[0])}
            accept="image/*"
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={uploading}>
          {uploading
            ? "Subiendo..."
            : editingBrandId
            ? "Actualizar Marca"
            : "Agregar Marca"}
        </button>
      </form>

      <hr />
      <h3>Marcas Existentes</h3>
      <ul className="list-group">
        {brands.map((brand) => (
          <li
            key={brand.id}
            className="list-group-item d-flex justify-content-between align-items-center"
          >
            <div className="d-flex align-items-center">
              {brand.image && (
                <img
                  src={brand.image}
                  alt={brand.name}
                  style={{ width: 50, height: 50, marginRight: 10 }}
                />
              )}
              {brand.name}
            </div>
            <div>
              <button
                className="btn btn-sm btn-warning me-2"
                onClick={() => handleEdit(brand)}
              >
                ✏️
              </button>
              <button
                className="btn btn-sm btn-danger"
                onClick={() => handleDelete(brand.id)}
              >
                🗑️
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
