// pages/Gastos.jsx
// HU08 - Visualización con listado dinámico mapeando array de objetos
// HU09 - Registro de Gasto con formularios controlados useState
import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { GastosService } from '../services/gastos';
import { CatalogosService } from '../services/catalogos';
import { Utils } from '../services/utils';
import GastoCard from '../components/GastoCard';

const EMPTY_FORM = { descripcion: '', monto: '', fecha: Utils.todayISO(), categoriaId: '', comercioId: '', medioPagoId: '' };

export default function Gastos() {
  const navigate = useNavigate();
  const location = useLocation();
  const isNuevo = location.pathname === '/gastos/nuevo';

  // HU09 - Formulario controlado con useState
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [guardado, setGuardado] = useState(false);

  // HU08 - Lista de gastos (datos simulados del service)
  const [filtro, setFiltro] = useState('mes');
  const [busqueda, setBusqueda] = useState('');
  const [editando, setEditando] = useState(null);

  const filtros = useMemo(() => {
    const now = new Date();
    if (filtro === 'hoy') return { fechaDesde: Utils.todayISO(), fechaHasta: Utils.todayISO() };
    if (filtro === 'semana') { const d = new Date(); d.setDate(d.getDate() - 7); return { fechaDesde: d.toISOString().split('T')[0], fechaHasta: Utils.todayISO() }; }
    if (filtro === 'mes') return { fechaDesde: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0], fechaHasta: Utils.todayISO() };
    return {};
  }, [filtro]);

  const gastos = useMemo(() => {
    let lista = GastosService.getGastos(filtros);
    if (busqueda.trim()) {
      const t = busqueda.toLowerCase();
      lista = lista.filter((g) =>
        g.descripcion.toLowerCase().includes(t) ||
        CatalogosService.getNombreById('categorias', g.categoriaId).toLowerCase().includes(t)
      );
    }
    return lista;
  }, [filtros, busqueda, guardado, editando]);

  // Catálogos para los selects
  const categorias = CatalogosService.getItems('categorias');
  const comercios = CatalogosService.getItems('comercios');
  const mediosPago = CatalogosService.getItems('mediosPago');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.descripcion || form.descripcion.trim().length < 3) errs.descripcion = 'Descripción muy corta.';
    if (!form.monto || parseFloat(form.monto) <= 0) errs.monto = 'Ingresa un monto válido.';
    if (!form.fecha) errs.fecha = 'Selecciona una fecha.';
    if (!form.categoriaId) errs.categoriaId = 'Selecciona una categoría.';
    if (!form.comercioId) errs.comercioId = 'Selecciona un comercio.';
    if (!form.medioPagoId) errs.medioPagoId = 'Selecciona un medio de pago.';
    return errs;
  };

  // HU09 - Al guardar, el nuevo registro aparece en la lista inmediatamente
  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    if (editando) {
      GastosService.updateGasto(editando, form);
      setEditando(null);
    } else {
      const result = GastosService.createGasto(form);
      if (!result.success) { setErrors({ general: result.message }); return; }
    }

    setForm(EMPTY_FORM);
    setErrors({});
    setGuardado((p) => !p); // Forzar re-render de la lista
    if (isNuevo) navigate('/gastos');
  };

  const handleEditar = (gasto) => {
    setForm({ descripcion: gasto.descripcion, monto: String(gasto.monto), fecha: gasto.fecha, categoriaId: gasto.categoriaId, comercioId: gasto.comercioId, medioPagoId: gasto.medioPagoId });
    setEditando(gasto.id);
    if (isNuevo) navigate('/gastos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEliminar = (id) => {
    if (window.confirm('¿Eliminar este gasto?')) {
      GastosService.deleteGasto(id);
      setGuardado((p) => !p);
    }
  };

  const cancelarEdicion = () => { setEditando(null); setForm(EMPTY_FORM); setErrors({}); };

  if (isNuevo || editando) {
    // Vista de formulario
    return (
      <div>
        <h1 style={styles.pageTitle}>{editando ? 'Editar gasto' : 'Nuevo gasto'}</h1>
        {errors.general && <div style={styles.errorBanner}>{errors.general}</div>}

        <div style={{ maxWidth: 700, background: '#fff', borderRadius: 16, padding: '2rem', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ gridColumn: '1/-1', ...styles.field }}>
                <label style={styles.label}>¿En qué gastaste?</label>
                <input name="descripcion" value={form.descripcion} onChange={handleChange} placeholder="Ej: Almuerzo ejecutivo" style={{ ...styles.input, ...(errors.descripcion ? styles.inputError : {}) }} />
                {errors.descripcion && <span style={styles.fieldError}>{errors.descripcion}</span>}
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Monto ($)</label>
                <input name="monto" type="number" min="1" value={form.monto} onChange={handleChange} placeholder="0" style={{ ...styles.input, ...(errors.monto ? styles.inputError : {}) }} />
                {errors.monto && <span style={styles.fieldError}>{errors.monto}</span>}
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Fecha</label>
                <input name="fecha" type="date" value={form.fecha} onChange={handleChange} style={{ ...styles.input, ...(errors.fecha ? styles.inputError : {}) }} />
                {errors.fecha && <span style={styles.fieldError}>{errors.fecha}</span>}
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Categoría</label>
                <select name="categoriaId" value={form.categoriaId} onChange={handleChange} style={{ ...styles.input, ...(errors.categoriaId ? styles.inputError : {}) }}>
                  <option value="">Seleccionar...</option>
                  {categorias.map((c) => <option key={c.id} value={c.id}>{c.icono} {c.nombre}</option>)}
                </select>
                {errors.categoriaId && <span style={styles.fieldError}>{errors.categoriaId}</span>}
                {categorias.length === 0 && <span style={{ fontSize: '0.72rem', color: '#636E72' }}>Primero agrega categorías.</span>}
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Comercio</label>
                <select name="comercioId" value={form.comercioId} onChange={handleChange} style={{ ...styles.input, ...(errors.comercioId ? styles.inputError : {}) }}>
                  <option value="">Seleccionar...</option>
                  {comercios.map((c) => <option key={c.id} value={c.id}>{c.icono} {c.nombre}</option>)}
                </select>
                {errors.comercioId && <span style={styles.fieldError}>{errors.comercioId}</span>}
              </div>

              <div style={{ ...styles.field, gridColumn: '1/-1' }}>
                <label style={styles.label}>Medio de pago</label>
                <select name="medioPagoId" value={form.medioPagoId} onChange={handleChange} style={{ ...styles.input, ...(errors.medioPagoId ? styles.inputError : {}) }}>
                  <option value="">Seleccionar...</option>
                  {mediosPago.map((m) => <option key={m.id} value={m.id}>{m.icono} {m.nombre}</option>)}
                </select>
                {errors.medioPagoId && <span style={styles.fieldError}>{errors.medioPagoId}</span>}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => { cancelarEdicion(); if (isNuevo) navigate('/gastos'); }} style={styles.btnCancel}>
                Cancelar
              </button>
              <button type="submit" style={styles.btnPrimary}>
                {editando ? 'Guardar cambios' : '✓ Confirmar gasto'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Vista de listado (HU08)
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h1 style={styles.pageTitle}>Historial de gastos</h1>
        <button onClick={() => navigate('/gastos/nuevo')} style={styles.btnPrimary}>+ Nuevo gasto</button>
      </div>

      {/* Filtros de tiempo */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {[['hoy', 'Hoy'], ['semana', 'Semana'], ['mes', 'Mes'], ['todos', 'Todos']].map(([key, label]) => (
          <button key={key} onClick={() => setFiltro(key)} style={{ padding: '0.4rem 1rem', borderRadius: 20, background: filtro === key ? '#1A7F6E' : '#fff', color: filtro === key ? '#fff' : '#636E72', border: filtro === key ? 'none' : '1.5px solid #F1F2F6', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit' }}>
            {label}
          </button>
        ))}
        <input
          value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar..."
          style={{ marginLeft: 'auto', padding: '0.4rem 0.85rem', borderRadius: 20, border: '1.5px solid #F1F2F6', fontSize: '0.82rem', outline: 'none', fontFamily: 'inherit' }}
        />
      </div>

      {/* HU08 - Listado dinámico mapeando array de gastos */}
      <div style={{ background: '#fff', borderRadius: 16, padding: '1.25rem', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
        {gastos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#636E72' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
            <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Sin resultados</p>
            <p style={{ fontSize: '0.85rem' }}>No hay gastos con los filtros actuales.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* HU08: Mapeo del array de objetos, datos pasan por props */}
            {gastos.map((gasto) => (
              <GastoCard
                key={gasto.id}
                gasto={gasto}
                onEliminar={handleEliminar}
                onEditar={handleEditar}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  pageTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.5rem', fontWeight: 700, color: '#2D3436' },
  field: { marginBottom: 14 },
  label: { display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#2D3436', marginBottom: '0.35rem' },
  input: { width: '100%', minHeight: 44, padding: '0 0.875rem', border: '1.5px solid #F1F2F6', borderRadius: 11, fontSize: '0.88rem', background: '#F8FAFC', color: '#2D3436', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' },
  inputError: { borderColor: '#1A7F6E' },
  fieldError: { fontSize: '0.72rem', color: '#1A7F6E', marginTop: 3, display: 'block' },
  errorBanner: { background: 'rgba(26,127,110,0.1)', border: '1px solid rgba(26,127,110,0.3)', borderRadius: 10, padding: '0.65rem 1rem', color: '#1A7F6E', fontSize: '0.83rem', marginBottom: '1rem' },
  btnPrimary: { padding: '0.65rem 1.5rem', background: '#1A7F6E', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer', fontFamily: 'inherit' },
  btnCancel: { padding: '0.65rem 1.25rem', background: '#F1F2F6', color: '#636E72', border: 'none', borderRadius: 10, fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer', fontFamily: 'inherit' },
};
