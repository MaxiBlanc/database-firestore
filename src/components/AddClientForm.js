import React, { useState, useEffect } from 'react';
import { toast } from "react-toastify";
import { db } from "../firebase/config";
import {
  collection,
  addDoc,
  // getDocs, // Ya no es necesario
  onSnapshot, // Importamos el listener en tiempo real
  deleteDoc,
  doc,
  updateDoc,
  query,      // Para crear consultas
  orderBy     // Para ordenar los resultados
} from "firebase/firestore";

const AddClientForm = () => {
  const [clientName, setClientName] = useState('');
  const [clients, setClients] = useState([]);
  const [editingClientId, setEditingClientId] = useState(null);

  // useEffect ahora escucha los cambios en la colección "Clients" en tiempo real.
  useEffect(() => {
    // Creamos una consulta para obtener los clientes ordenados por su nombre.
    const q = query(collection(db, "Clients"), orderBy("name", "asc"));

    // onSnapshot se suscribe a la consulta.
    // Se ejecuta una vez para cargar los datos iniciales y luego
    // cada vez que un cliente es agregado, modificado o eliminado.
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const clientsList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setClients(clientsList);
    });

    // Se retorna la función de limpieza para cerrar la conexión
    // cuando el componente se desmonte. ¡Esto es crucial!
    return () => unsubscribe();
  }, []); // El array vacío asegura que la suscripción se haga solo una vez.

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!clientName.trim()) {
      toast.error("Por favor, ingresa un nombre de cliente.");
      return;
    }

    try {
      if (editingClientId) {
        // Actualizar cliente existente
        const docRef = doc(db, "Clients", editingClientId);
        await updateDoc(docRef, { name: clientName });
        toast.success("Cliente actualizado correctamente.");
        setEditingClientId(null);
      } else {
        // Agregar nuevo cliente
        await addDoc(collection(db, "Clients"), {
          name: clientName,
          createdAt: new Date(), // Es buena práctica guardar la fecha de creación
        });
        toast.success("Cliente agregado con éxito.");
      }

      setClientName('');
      // ¡Ya no necesitamos llamar a fetchClients()! La UI se actualiza sola.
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
    // Puedes mantener window.confirm si funciona bien para ti.
    if (window.confirm("¿Estás seguro de eliminar este cliente?")) {
      await deleteDoc(doc(db, "Clients", id));
      toast.success("Cliente eliminado.");
      // ¡Tampoco necesitamos llamar a fetchClients() aquí!
    }
  };

  // El JSX no necesita ningún cambio.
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