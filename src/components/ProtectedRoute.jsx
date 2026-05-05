// components/ProtectedRoute.jsx
// HU07 - Privacidad de Información: Rutas Protegidas
// Si el usuario no está logueado, redirige al Login
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { session } = useAuth();
  const location = useLocation();

  if (!session.active) {
    // Guarda la ruta a la que intentaba acceder para redirigir después del login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
