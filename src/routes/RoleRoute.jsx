import { Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../firebase/config";

export default function RoleRoute({ children }) {
  const [user, loading] = useAuthState(auth);

  if (loading) return null;

  // Si no está logueado, redirige al login
  if (!user) return <Navigate to="/login" />;

  // Si el user NO es el admin, redirige al inicio
  if (user.email !==  process.env.REACT_APP_ADMIN_EMAIL) {
    return <Navigate to="/" />;
  }

  // Si es admin, muestra el componente protegido
  return children;
}
