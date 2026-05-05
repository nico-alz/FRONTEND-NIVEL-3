// pages/Categorias.jsx
import CatalogoPage from '../components/CatalogoPage';

export default function Categorias() {
  return (
    <CatalogoPage
      tipo="categorias"
      titulo="Mis Categorías"
      descripcion="Organiza tus gastos en grupos para ver en qué se te va el dinero."
      placeholder="Ej: Alimentación"
    />
  );
}
