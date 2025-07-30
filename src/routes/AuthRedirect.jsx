import { Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../firebase/config";

export function AuthRedirect({ children }) {
  const [user, loading] = useAuthState(auth);

  if (loading) return null;
  return user ? <Navigate to="/" /> : children;
}
