import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile  } from "firebase/auth";
import { auth } from "../firebase/config";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Actualizar el perfil con el nombre
      await updateProfile(userCredential.user, {
        displayName: name,
      });

      navigate("/");
    } catch (error) {
      alert("Error al registrarse: " + error.message);
    }
  };

  return (
    <div className="container mt-5">
      <h2>Crear cuenta</h2>
      <form onSubmit={handleRegister}>
        <div className="mb-3">
          <label>Nombre</label>
          <input type="text" className="form-control" value={name}
                 onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="mb-3">
          <label>Email</label>
          <input type="email" className="form-control" value={email}
                 onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="mb-3">
          <label>Contraseña</label>
          <input type="password" className="form-control" value={password}
                 onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit" className="btn btn-primary">Registrarse</button>
        <br></br>
        <Link to="/login"> Iniciar Sesion </Link>
      </form>
    </div>
  );
}