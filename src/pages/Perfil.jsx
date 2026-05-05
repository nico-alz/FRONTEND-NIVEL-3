// pages/Perfil.jsx
// HU10 - Cierre de Sesión (Logout)
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Storage } from '../services/storage';
import { GastosService } from '../services/gastos';
import { Utils } from '../services/utils';

export default function Perfil() {
  const { session, logout, refreshSession } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ 
    nombre: session.nombre || '', 
    email: session.email || '', 
    avatar: session.avatar || '', 
    salario: session.salario || '', 
    presupuesto: session.presupuesto || '' 
  });
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  const totales = GastosService.calcularTotales();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.nombre.trim() || form.nombre.trim().length < 2) errs.nombre = 'Nombre demasiado corto.';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Correo inválido.';
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    const usuarios = Storage.get('usuarios') || [];
    const idx = usuarios.findIndex((u) => u.id === session.usuarioActivoId);
    if (idx !== -1) {
      usuarios[idx].nombre = form.nombre.trim();
      usuarios[idx].email = form.email.trim();
      usuarios[idx].salario = Number(form.salario);
      usuarios[idx].presupuesto = Number(form.presupuesto);
      if (form.avatar) usuarios[idx].avatar = form.avatar;
      Storage.save('usuarios', usuarios);
    }
    const updatedSession = { 
      ...session, 
      nombre: form.nombre.trim(), 
      email: form.email.trim(), 
      avatar: form.avatar || session.avatar,
      salario: Number(form.salario),
      presupuesto: Number(form.presupuesto)
    };
    Storage.save('session', updatedSession);
    refreshSession();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const avatarSrc =
    form.avatar ||
    session.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(session.nombre || 'U')}&background=1A7F6E&color=fff&size=128`;

  return (
    <div>
      <h1 style={styles.pageTitle}>Mi Perfil</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.25rem', alignItems: 'start' }}>
        {/* Panel de usuario */}
        <div style={{ ...styles.panel, textAlign: 'center' }}>
          <div style={{ height: 40, background: 'linear-gradient(135deg,#1A7F6E,#2196A6)', borderRadius: '12px 12px 0 0', margin: '-1.25rem -1.25rem 0', position: 'relative', overflow: 'hidden' }} />
          <img src={avatarSrc} alt={session.nombre} style={{ width: 80, height: 80, borderRadius: '50%', border: '3px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', marginTop: -1, marginBottom: '1rem', display: 'block', marginLeft: 'auto', marginRight: 'auto', objectFit: 'cover' }} />
          <h2 style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.1rem', fontWeight: 700, color: '#2D3436', marginBottom: '0.25rem' }}>{session.nombre}</h2>
          <p style={{ color: '#636E72', fontSize: '0.82rem', marginBottom: '1.25rem' }}>{session.email}</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <StatBox label="Total gastado" value={Utils.formatCurrency(totales.total)} color="#1A7F6E" />
            <StatBox label="Transacciones" value={totales.cantidad} color="#60D394" />
          </div>

          {session.documento && (
            <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#FFFBF9', borderRadius: 10, fontSize: '0.8rem', color: '#636E72' }}>
              <strong style={{ display: 'block', color: '#2D3436' }}>Documento</strong>
              {session.tipoDocumento}: {session.documento}
            </div>
          )}
        </div>

        {/* Configuración */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Datos personales */}
          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>Datos personales</h2>
            {saved && <div style={styles.successBanner}>✓ Perfil actualizado</div>}

            <form onSubmit={handleSave}>
              <div style={styles.field}>
                <label style={styles.label}>Nombre completo</label>
                <input name="nombre" value={form.nombre} onChange={handleChange}
                  style={{ ...styles.input, ...(errors.nombre ? styles.inputError : {}) }} />
                {errors.nombre && <span style={styles.fieldError}>{errors.nombre}</span>}
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Correo electrónico</label>
                <input name="email" type="email" value={form.email} onChange={handleChange}
                  style={{ ...styles.input, ...(errors.email ? styles.inputError : {}) }} />
                {errors.email && <span style={styles.fieldError}>{errors.email}</span>}
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Foto de perfil</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      setForm(prev => ({ ...prev, avatar: event.target.result }));
                    };
                    reader.readAsDataURL(file);
                  }}
                  style={{ fontSize: '0.85rem', color: '#636E72' }}
                />
                {form.avatar && (
                  <img src={form.avatar} alt="preview" style={{ width: 60, height: 60, borderRadius: '50%', marginTop: '0.5rem', objectFit: 'cover', border: '2px solid #1A7F6E' }} />
                )}
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Salario mensual ($)</label>
                <input
                  name="salario" type="number" min={0}
                  value={form.salario}
                  onChange={(e) => setForm(p => ({ ...p, salario: e.target.value }))}
                  style={styles.input}
                  placeholder="Ej: 2000000"
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Presupuesto para gastos hormiga ($)</label>
                <input
                  name="presupuesto" type="number" min={0}
                  value={form.presupuesto}
                  onChange={(e) => setForm(p => ({ ...p, presupuesto: e.target.value }))}
                  style={styles.input}
                  placeholder="Ej: 400000"
                />
                {form.salario > 0 && (
                  <span style={{ fontSize: '0.72rem', color: '#1A7F6E', marginTop: 4, display: 'block' }}>
                    💡 Recomendado: entre ${(form.salario * 0.2).toLocaleString('es-CO')} y ${(form.salario * 0.3).toLocaleString('es-CO')}
                  </span>
                )}
              </div>

              <button type="submit" style={styles.btnPrimary}>Guardar cambios</button>
            </form>
          </div>

          {/* Seguridad - HU10 */}
          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>Seguridad</h2>
            <p style={{ color: '#636E72', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Cierra tu sesión de forma segura en este dispositivo.
            </p>
            <button onClick={handleLogout} style={{ ...styles.btnOutline, color: '#EE6055', borderColor: '#EE6055' }}>
              🚪 Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, color }) {
  return (
    <div style={{ background: '#FFFBF9', border: '1px solid #F1F2F6', borderRadius: 10, padding: '0.75rem' }}>
      <div style={{ fontSize: '0.7rem', color: '#636E72', textTransform: 'uppercase', fontWeight: 600, marginBottom: 4 }}>{label}</div>
      <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.1rem', fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

const styles = {
  pageTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.5rem', fontWeight: 700, color: '#2D3436', marginBottom: '1.25rem' },
  panel: { background: '#fff', borderRadius: 16, padding: '1.25rem', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', border: '1px solid #F1F2F6' },
  panelTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1rem', fontWeight: 700, color: '#2D3436', marginBottom: '1rem' },
  field: { marginBottom: 14 },
  label: { display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#2D3436', marginBottom: '0.35rem' },
  input: { width: '100%', minHeight: 44, padding: '0 0.875rem', border: '1.5px solid #F1F2F6', borderRadius: 11, fontSize: '0.88rem', background: '#F8FAFC', color: '#2D3436', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' },
  inputError: { borderColor: '#1A7F6E' },
  fieldError: { fontSize: '0.72rem', color: '#1A7F6E', marginTop: 3, display: 'block' },
  successBanner: { background: 'rgba(96,211,148,0.1)', border: '1px solid rgba(96,211,148,0.3)', borderRadius: 10, padding: '0.6rem 1rem', color: '#2d8f5e', fontSize: '0.83rem', marginBottom: '1rem' },
  btnPrimary: { padding: '0.65rem 1.5rem', background: '#1A7F6E', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer', fontFamily: 'inherit' },
  btnOutline: { padding: '0.65rem 1.5rem', background: 'transparent', border: '1.5px solid', borderRadius: 10, fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer', fontFamily: 'inherit' },
};