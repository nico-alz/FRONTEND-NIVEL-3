// pages/Comercios.jsx
import CatalogoPage from '../components/CatalogoPage';

export default function Comercios() {
  return (
    <CatalogoPage
      tipo="comercios"
      titulo="Mis Comercios"
      descripcion="Registra los lugares donde sueles gastar para tener estadísticas más precisas."
      placeholder="Ej: Starbucks"
    />
  );
}
