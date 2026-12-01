import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

// Wraps the /admin routes: visitors who are not logged in are sent to the homepage
export default function RequireAdmin({ children }) {
  const { isAdmin, checking } = useAuth();
  if (checking) return <Loader label="Checking access" />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}
