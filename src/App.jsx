// App.jsx
// HU07 - Rutas Protegidas: lógica de redirección
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';

// Páginas públicas
import Login from './pages/Login';
import Register from './pages/Register';

// Páginas privadas
import Dashboard from './pages/Dashboard';
import Gastos from './pages/Gastos';
import Categorias from './pages/Categorias';
import Comercios from './pages/Comercios';
import MediosPago from './pages/MediosPago';
import Perfil from './pages/Perfil';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* HU07 - Rutas privadas envueltas en ProtectedRoute */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="gastos" element={<Gastos />} />
            <Route path="gastos/nuevo" element={<Gastos />} />
            <Route path="categorias" element={<Categorias />} />
            <Route path="comercios" element={<Comercios />} />
            <Route path="medios-pago" element={<MediosPago />} />
            <Route path="perfil" element={<Perfil />} />
          </Route>

          {/* Cualquier ruta desconocida → login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
