import React, { useState, useEffect } from 'react';
import { toast } from "react-toastify";
import { db } from "../firebase/config";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

const AddClientForm = () => {
  const [clientName, setClientName] = useState('');
  const [clients, setClients] = useState([]);
  const [editingClientId, setEditingClientId] = useState(null);

  const fetchClients = async () => {
    const snapshot = await getDocs(collection(db, "Clients"));
    const clientsList = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setClients(clientsList);
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!clientName) {
      toast.error("Por favor, ingresa un nombre de cliente.");
      return;
    }

    try {
      if (editingClientId) {
        const docRef = doc(db, "Clients", editingClientId);
        await updateDoc(docRef, { name: clientName });
        toast.success("Cliente actualizado correctamente.");
        setEditingClientId(null);
      } else {
        await addDoc(collection(db, "Clients"), {
          name: clientName,
          createdAt: new Date(),
        });
        toast.success("Cliente agregado con éxito.");
      }

      setClientName('');
      fetchClients();
    } catch (error) {
      console.error("Error al guardar cliente:", error);
      toast.error("Error al guardar cliente.");
    }
  };

  const handleEdit = (client) => {
    setClientName(client.name);
    setEditingClientId(client.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar este cliente?")) {
      await deleteDoc(doc(db, "Clients", id));
      fetchClients();
    }
  };

  return (
    <div className="container mt-4">
      <div className="col-md-4 offset-md-4">
        <form onSubmit={handleSubmit} className="card card-body bg-secondary">
          <h2 className="text-center">{editingClientId ? "Editar Cliente" : "Agregar Cliente"}</h2>

          <div className="input-group mb-3">
            <input
              type="text"
              className="form-control"
              placeholder="Nombre del Cliente"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
            />
          </div>

          <button
            className="btn btn-primary btn-block"
            type="submit"
            disabled={!clientName}
          >
            {editingClientId ? "Actualizar Cliente" : "Agregar Cliente"}
          </button>
        </form>
      </div>

      <hr />
      <div className="col-md-6 offset-md-3 mt-4">
        <h3>Clientes existentes</h3>
        <ul className="list-group">
          {clients.map((client) => (
            <li
              key={client.id}
              className="list-group-item d-flex justify-content-between align-items-center"
            >
              {client.name}
              <div>
                <button
                  className="btn btn-sm btn-warning me-2"
                  onClick={() => handleEdit(client)}
                >
                  ✏️
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDelete(client.id)}
                >
                  🗑️
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AddClientForm;
