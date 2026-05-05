// components/GastoCard.jsx
// HU08 - La información de cada gasto pasa mediante props
import { Utils } from '../services/utils';
import { CatalogosService } from '../services/catalogos';

/**
 * Componente de UI que recibe cada gasto como prop.
 * Demuestra el flujo de datos mediante Props (HU08).
 */
export default function GastoCard({ gasto, onEliminar, onEditar }) {
  const catNombre = CatalogosService.getNombreById('categorias', gasto.categoriaId);
  const catIcono = CatalogosService.getIconoById('categorias', gasto.categoriaId);
  const medNombre = CatalogosService.getNombreById('mediosPago', gasto.medioPagoId);
  const medIcono = CatalogosService.getIconoById('mediosPago', gasto.medioPagoId);
  const comNombre = CatalogosService.getNombreById('comercios', gasto.comercioId);

  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #F1F2F6',
        borderRadius: '12px',
        padding: '1rem 1.25rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        transition: 'box-shadow 0.2s',
      }}
      className="gasto-card-item"
    >
      {/* Ícono categoría */}
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: '50%',
          background: 'rgba(26,127,110,0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.3rem',
          flexShrink: 0,
        }}
      >
        {catIcono}
      </div>

      {/* Contenido principal */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#2D3436', marginBottom: 2 }}>
          {gasto.descripcion}
        </div>
        <div style={{ fontSize: '0.75rem', color: '#636E72', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span>{catNombre}</span>
          <span>·</span>
          <span>{comNombre}</span>
          <span>·</span>
          <span>{medIcono} {medNombre}</span>
          <span>·</span>
          <span>{Utils.formatDate(gasto.fecha)}</span>
        </div>
      </div>

      {/* Monto */}
      <div style={{ fontWeight: 700, color: '#1A7F6E', fontSize: '0.95rem', flexShrink: 0 }}>
        -{Utils.formatCurrency(gasto.monto)}
      </div>

      {/* Acciones */}
      <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
        <button
          onClick={() => onEditar(gasto)}
          style={{
            background: 'none', border: '1px solid #F1F2F6', borderRadius: 8,
            width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#636E72', transition: 'all 0.2s',
          }}
          title="Editar"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
        <button
          onClick={() => onEliminar(gasto.id)}
          style={{
            background: 'none', border: '1px solid #F1F2F6', borderRadius: 8,
            width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#1A7F6E', transition: 'all 0.2s',
          }}
          title="Eliminar"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>
    </div>
  );
}
