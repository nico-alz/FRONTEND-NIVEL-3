// pages/MediosPago.jsx
import CatalogoPage from '../components/CatalogoPage';

export default function MediosPago() {
  return (
    <CatalogoPage
      tipo="mediosPago"
      titulo="Medios de Pago"
      descripcion="Registra tus tarjetas, efectivo o billeteras digitales para saber de dónde sale cada migaja."
      placeholder="Ej: Efectivo"
    />
  );
}
