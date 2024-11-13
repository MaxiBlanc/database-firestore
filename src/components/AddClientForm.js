import React, { useState } from 'react';
import { toast } from "react-toastify";
import { saveClient } from '../firebase/api'; // Asegúrate de tener esta función en tu API

const AddClientForm = () => {
  const [clientName, setClientName] = useState('');
  const [password, setPassword] = useState(''); // Estado para la contraseña

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!clientName) {
      toast.error("Por favor, ingresa un nombre de cliente.");
      return;
    }

    await saveClient({ name: clientName }); // Guarda el cliente
    toast.success("Cliente agregado con éxito.");
    setClientName(''); // Limpiar el formulario
    setPassword(''); // Limpiar la contraseña
  };

  return (
    <div className="col-md-4 offset-md-4">
      <form onSubmit={handleSubmit} className="card card-body bg-secondary">
        <h2 className="text-center">Agregar Cliente</h2>

        <div className="input-group mb-3">
          <input
            type="text"
            className="form-control"
            placeholder="Nombre del Cliente"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
          />
        </div>

        {/* Campo de contraseña */}
        <label htmlFor="password">Contraseña:</label>
        <div className="input-group">
          <div className="input-group-text bg-dark">
            <i className="material-icons">lock</i>
          </div>
          <input
            type="password"
            className="form-control"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
<br></br>
        <button
          className="btn btn-primary btn-block"
          type="submit"
          disabled={!clientName || password !== "2408"} // Validación de la contraseña
        >
          Agregar Cliente
        </button>
      </form>
    </div>
  );
};

export default AddClientForm;
