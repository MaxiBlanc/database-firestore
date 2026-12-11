import { useState } from "react";
import { auth } from "../firebase/config";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";

// Cuentas de demostración. El rol de administrador se define por el mail
// configurado en REACT_APP_ADMIN_EMAIL (ver .env).
const DEMO_ACCOUNTS = {
  admin: {
    email: process.env.REACT_APP_ADMIN_EMAIL || "admin@demo-distribuidora.com",
    password: "Demo1234",
    name: "Admin Demo",
  },
  vendedor: {
    email: "vendedor@demo-distribuidora.com",
    password: "Demo1234",
    name: "Vendedor Demo",
  },
};

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loadingDemo, setLoadingDemo] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/");
    } catch (error) {
      alert("Error al iniciar sesión: " + error.message);
    }
  };

  // Inicia sesión con una cuenta demo. Si la cuenta todavía no existe
  // en Firebase, la crea en el momento con su nombre.
  const handleDemoLogin = async (role) => {
    const account = DEMO_ACCOUNTS[role];
    setLoadingDemo(role);
    try {
      await signInWithEmailAndPassword(auth, account.email, account.password);
      navigate("/");
    } catch (error) {
      const notFound =
        error.code === "auth/user-not-found" ||
        error.code === "auth/invalid-credential";
      if (!notFound) {
        alert("No se pudo entrar a la demo: " + error.message);
        setLoadingDemo(null);
        return;
      }
      try {
        const cred = await createUserWithEmailAndPassword(
          auth,
          account.email,
          account.password
        );
        await updateProfile(cred.user, { displayName: account.name });
        navigate("/");
      } catch (createError) {
        alert("No se pudo entrar a la demo: " + createError.message);
        setLoadingDemo(null);
      }
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: 480 }}>
      <h2>Iniciar sesión</h2>

      <div className="card my-4">
        <div className="card-body">
          <h5 className="card-title">Probar la demo</h5>
          <p className="card-text text-muted mb-3">
            Entrá con un clic, sin registrarte.
          </p>
          <div className="d-grid gap-2">
            <button
              type="button"
              className="btn btn-success"
              disabled={loadingDemo !== null}
              onClick={() => handleDemoLogin("admin")}
            >
              {loadingDemo === "admin" ? "Entrando..." : "Entrar como administrador"}
            </button>
            <button
              type="button"
              className="btn btn-outline-success"
              disabled={loadingDemo !== null}
              onClick={() => handleDemoLogin("vendedor")}
            >
              {loadingDemo === "vendedor" ? "Entrando..." : "Entrar como vendedor"}
            </button>
          </div>
          <small className="text-muted d-block mt-3">
            Administrador: {DEMO_ACCOUNTS.admin.email} · Vendedor:{" "}
            {DEMO_ACCOUNTS.vendedor.email} · Contraseña: Demo1234
          </small>
        </div>
      </div>

      <form onSubmit={handleLogin}>
        <div className="mb-3">
          <label>Email</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label>Contraseña</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Iniciar sesión
        </button>
        <br />
        <Link to="/register">Registrarse</Link>
      </form>
    </div>
  );
}
