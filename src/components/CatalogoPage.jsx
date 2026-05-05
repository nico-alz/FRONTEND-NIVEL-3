// components/CatalogoPage.jsx
// Componente reutilizable para Categorías, Comercios y Medios de pago
// Demuestra comunicación entre componentes mediante Props
import { useState } from 'react';
import { CatalogosService } from '../services/catalogos';

const ICON_OPTIONS = {
  categorias: [
    '📌','🍔','🚗','🛍️','🎬','🏥','🏠','🎓','🎁','📱','✈️','💡','🍿','💪','🐾','☕','🍕',
  ],
  comercios: [
    '🏪','🛒','☕','🍔','🍕','🍣','👗','💊','⛽','💻','📚','🏢','🏋️','🎭','🚌',
  ],
  mediosPago: [
    '💵','💳','🏦','📱','💰','🪙','💸','🔑',
  ],
};

/**
 * Props recibidos desde cada página padre:
 * - tipo: 'categorias' | 'comercios' | 'mediosPago'
 * - titulo: string
 * - descripcion: string
 * - placeholder: string
 */
export default function CatalogoPage({ tipo, titulo, descripcion, placeholder }) {
  const [items, setItems] = useState(() => CatalogosService.getItems(tipo));
  const [form, setForm] = useState({ nombre: '', icono: ICON_OPTIONS[tipo][0] });
  const [editando, setEditando] = useState(null);
  const [errors, setErrors] = useState({});
  const [busqueda, setBusqueda] = useState('');

  const iconos = ICON_OPTIONS[tipo] || ICON_OPTIONS.categorias;

  const refrescar = () => setItems(CatalogosService.getItems(tipo));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.nombre.trim() || form.nombre.trim().length < 2) errs.nombre = 'El nombre debe tener al menos 2 caracteres.';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    let result;
    if (editando) {
      result = CatalogosService.updateItem(tipo, editando, form.nombre, form.icono);
    } else {
      result = CatalogosService.addItem(tipo, form.nombre, form.icono);
    }

    if (result.success) {
      refrescar();
      setForm({ nombre: '', icono: iconos[0] });
      setEditando(null);
      setErrors({});
    } else {
      setErrors({ nombre: result.message });
    }
  };

  const handleEditar = (item) => {
    setEditando(item.id);
    setForm({ nombre: item.nombre, icono: item.icono });
  };

  const handleEliminar = (id) => {
    if (window.confirm('¿Eliminar este elemento?')) {
      CatalogosService.deleteItem(tipo, id);
      refrescar();
    }
  };

  const itemsFiltrados = busqueda
    ? items.filter((i) => i.nombre.toLowerCase().includes(busqueda.toLowerCase()))
    : items;

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={styles.pageTitle}>{titulo}</h1>
        <p style={{ color: '#636E72', fontSize: '0.88rem' }}>{descripcion}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.25rem', alignItems: 'start' }}>
        {/* Formulario */}
        <div style={styles.panel}>
          <h2 style={styles.panelTitle}>{editando ? 'Editar' : 'Agregar nuevo'}</h2>

          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Nombre</label>
              <input
                name="nombre" value={form.nombre} onChange={handleChange}
                placeholder={placeholder}
                style={{ ...styles.input, ...(errors.nombre ? styles.inputError : {}) }}
              />
              {errors.nombre && <span style={styles.fieldError}>{errors.nombre}</span>}
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Ícono</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {iconos.map((ic) => (
                  <button
                    key={ic} type="button"
                    onClick={() => setForm((p) => ({ ...p, icono: ic }))}
                    style={{
                      width: 36, height: 36, borderRadius: 8, border: form.icono === ic ? '2px solid #1A7F6E' : '1.5px solid #F1F2F6',
                      background: form.icono === ic ? 'rgba(26,127,110,0.08)' : '#fff',
                      cursor: 'pointer', fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              {editando && (
                <button type="button" onClick={() => { setEditando(null); setForm({ nombre: '', icono: iconos[0] }); }} style={styles.btnCancel}>
                  Cancelar
                </button>
              )}
              <button type="submit" style={{ ...styles.btnPrimary, flex: 1 }}>
                {editando ? 'Guardar' : '+ Agregar'}
              </button>
            </div>
          </form>
        </div>

        {/* Lista */}
        <div style={styles.panel}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={styles.panelTitle}>Lista ({items.length})</h2>
            <input
              value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar..."
              style={{ padding: '0.35rem 0.75rem', border: '1.5px solid #F1F2F6', borderRadius: 20, fontSize: '0.8rem', outline: 'none', fontFamily: 'inherit' }}
            />
          </div>

          {itemsFiltrados.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem', color: '#636E72' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📭</div>
              <p style={{ fontSize: '0.85rem' }}>
                {busqueda ? 'Sin resultados.' : `Aún no tienes ${titulo.toLowerCase()}.`}
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
              {itemsFiltrados.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: '#FFFBF9', border: '1px solid #F1F2F6', borderRadius: 12,
                    padding: '1rem 0.75rem', textAlign: 'center', position: 'relative',
                    transition: 'box-shadow 0.2s',
                  }}
                >
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>{item.icono}</div>
                  <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#2D3436', marginBottom: '0.6rem', wordBreak: 'break-word' }}>
                    {item.nombre}
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center' }}>
                    <button onClick={() => handleEditar(item)} style={styles.actionBtn} title="Editar">✏️</button>
                    <button onClick={() => handleEliminar(item.id)} style={{ ...styles.actionBtn, color: '#1A7F6E' }} title="Eliminar">🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  pageTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.5rem', fontWeight: 700, color: '#2D3436', marginBottom: '0.25rem' },
  panel: { background: '#fff', borderRadius: 16, padding: '1.25rem', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', border: '1px solid #F1F2F6' },
  panelTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1rem', fontWeight: 700, color: '#2D3436', marginBottom: '1rem' },
  field: { marginBottom: 14 },
  label: { display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#2D3436', marginBottom: '0.35rem' },
  input: { width: '100%', minHeight: 44, padding: '0 0.875rem', border: '1.5px solid #F1F2F6', borderRadius: 11, fontSize: '0.88rem', background: '#F8FAFC', color: '#2D3436', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' },
  inputError: { borderColor: '#1A7F6E' },
  fieldError: { fontSize: '0.72rem', color: '#1A7F6E', marginTop: 3, display: 'block' },
  btnPrimary: { padding: '0.65rem 1.25rem', background: '#1A7F6E', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'inherit' },
  btnCancel: { padding: '0.65rem 1rem', background: '#F1F2F6', color: '#636E72', border: 'none', borderRadius: 10, fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'inherit' },
  actionBtn: { background: 'none', border: '1px solid #F1F2F6', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', fontSize: '0.75rem' },
};
