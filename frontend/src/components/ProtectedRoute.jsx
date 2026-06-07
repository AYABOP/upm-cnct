import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const match = location.pathname.match(/^\/(?:espace|roles)\/([^/]+)/);
    const loginTarget = match ? `/login/${match[1]}` : "/login";
    return <Navigate to={loginTarget} replace state={{ from: location.pathname }} />;
  }

  if (user?.isFirstLogin && location.pathname !== "/premiere-connexion" && !location.pathname.startsWith("/activation-compte")) {
    return <Navigate to="/premiere-connexion" replace />;
  }

  return children;
}
