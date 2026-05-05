// pages/Register.jsx
// HU05 - Registro de Usuario: nombres, tipoDocumento, documento, edad
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const TIPOS_DOC = ['Cédula de ciudadanía', 'Tarjeta de identidad', 'Pasaporte', 'Cédula de extranjería'];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  // Formulario controlado con useState (requisito HU05)
  const [form, setForm] = useState({
    nombres: '',
    tipoDocumento: '',
    documento: '',
    edad: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.nombres.trim() || form.nombres.trim().length < 2)
      errs.nombres = 'Ingresa tu nombre completo (mínimo 2 caracteres).';
    if (!form.tipoDocumento)
      errs.tipoDocumento = 'Selecciona el tipo de documento.';
    if (!form.documento.trim() || form.documento.trim().length < 5)
      errs.documento = 'El documento debe tener al menos 5 caracteres.';
    if (!form.edad || Number(form.edad) < 5 || Number(form.edad) > 120)
      errs.edad = 'Ingresa una edad válida (5-120).';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Ingresa un correo electrónico válido.';
    if (!form.password || form.password.length < 6)
      errs.password = 'La contraseña debe tener al menos 6 caracteres.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    const result = register(form);
    setLoading(false);

    if (result.success) {
      setSuccessMsg('¡Cuenta creada! Redirigiendo al login...');
      setTimeout(() => navigate('/login'), 1500);
    } else {
      setErrors({ general: result.message });
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Panel de marca */}
        <div style={styles.brandPanel}>
          <div style={styles.brandCircle1} />
          <div style={styles.brandCircle2} />
          <div style={styles.brandContent}>
            <span style={{ fontSize: '4rem', display: 'block', marginBottom: '1rem' }}>🍪</span>
            <h2 style={styles.brandTitle}>Únete a Migaja</h2>
            <p style={styles.brandTagline}>Cada migaja cuenta.</p>
            <p style={styles.brandDesc}>Crea tu cuenta y empieza a controlar tus gastos hormiga hoy mismo.</p>
            <Link to="/login" style={styles.btnGhost}>Ya tengo cuenta</Link>
          </div>
        </div>

        {/* Panel de formulario */}
        <div style={styles.formPanel}>
          <h1 style={styles.formTitle}>Crea tu cuenta</h1>
          <p style={styles.formSubtitle}>Comienza a controlar tus gastos hoy.</p>

          {errors.general && <div style={styles.errorBanner}>{errors.general}</div>}
          {successMsg && <div style={styles.successBanner}>{successMsg}</div>}

          <form onSubmit={handleSubmit} noValidate>
            {/* Nombres */}
            <div style={styles.field}>
              <label style={styles.label}>Nombres completos</label>
              <input
                type="text" name="nombres" value={form.nombres}
                onChange={handleChange} placeholder="Ej: Juan Pérez"
                style={{ ...styles.input, ...(errors.nombres ? styles.inputError : {}) }}
              />
              {errors.nombres && <span style={styles.fieldError}>{errors.nombres}</span>}
            </div>

            {/* Tipo y número de documento en fila */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={styles.field}>
                <label style={styles.label}>Tipo de documento</label>
                <select
                  name="tipoDocumento" value={form.tipoDocumento}
                  onChange={handleChange}
                  style={{ ...styles.input, ...(errors.tipoDocumento ? styles.inputError : {}) }}
                >
                  <option value="">Seleccionar...</option>
                  {TIPOS_DOC.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                {errors.tipoDocumento && <span style={styles.fieldError}>{errors.tipoDocumento}</span>}
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Número de documento</label>
                <input
                  type="text" name="documento" value={form.documento}
                  onChange={handleChange} placeholder="Ej: 1234567890"
                  style={{ ...styles.input, ...(errors.documento ? styles.inputError : {}) }}
                />
                {errors.documento && <span style={styles.fieldError}>{errors.documento}</span>}
              </div>
            </div>

            {/* Edad */}
            <div style={styles.field}>
              <label style={styles.label}>Edad</label>
              <input
                type="number" name="edad" value={form.edad}
                onChange={handleChange} placeholder="Ej: 22" min={5} max={120}
                style={{ ...styles.input, ...(errors.edad ? styles.inputError : {}) }}
              />
              {errors.edad && <span style={styles.fieldError}>{errors.edad}</span>}
            </div>

            {/* Salario */}
            <div style={styles.field}>
              <label style={styles.label}>Salario mensual ($)</label>
              <input
                type="number" name="salario" value={form.salario}
                onChange={handleChange} placeholder="Ej: 2000000" min={0}
                style={{ ...styles.input, ...(errors.salario ? styles.inputError : {}) }}
              />
              {errors.salario && <span style={styles.fieldError}>{errors.salario}</span>}
            </div>

            {/* Presupuesto */}
            <div style={styles.field}>
              <label style={styles.label}>Presupuesto para gastos hormiga ($)</label>
              <input
                type="number" name="presupuesto" value={form.presupuesto}
                onChange={handleChange} placeholder="Ej: 400000" min={0}
                style={{ ...styles.input, ...(errors.presupuesto ? styles.inputError : {}) }}
              />
              {form.salario > 0 && (
              <span style={{ fontSize: '0.72rem', color: '#1A7F6E', marginTop: 4, display: 'block' }}>
                💡 Recomendado: entre ${(form.salario * 0.2).toLocaleString('es-CO')} (20%) y ${(form.salario * 0.3).toLocaleString('es-CO')} (30%)
              </span>
              )}
              {errors.presupuesto && <span style={styles.fieldError}>{errors.presupuesto}</span>}
            </div>

            {/* Email */}
            <div style={styles.field}>
              <label style={styles.label}>Correo electrónico</label>
              <input
                type="email" name="email" value={form.email}
                onChange={handleChange} placeholder="tu@email.com"
                style={{ ...styles.input, ...(errors.email ? styles.inputError : {}) }}
              />
              {errors.email && <span style={styles.fieldError}>{errors.email}</span>}
            </div>

            {/* Password */}
            <div style={styles.field}>
              <label style={styles.label}>Contraseña</label>
              <input
                type="password" name="password" value={form.password}
                onChange={handleChange} placeholder="Mínimo 6 caracteres"
                style={{ ...styles.input, ...(errors.password ? styles.inputError : {}) }}
              />
              {errors.password && <span style={styles.fieldError}>{errors.password}</span>}
            </div>

            <button
              type="submit" disabled={loading}
              style={{ ...styles.btnSubmit, ...(loading ? styles.btnDisabled : {}) }}
            >
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <p style={styles.footer}>
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" style={styles.linkCoral}>Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f6f7f9, #e9edf2)', padding: '1.5rem' },
  card: { width: '100%', maxWidth: 960, borderRadius: 18, display: 'flex', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', background: '#fff' },
  brandPanel: { flex: '0 0 38%', background: 'linear-gradient(145deg, #1A7F6E 0%, #2196A6 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', padding: '3rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden' },
  brandCircle1: { position: 'absolute', borderRadius: '50%', background: 'rgba(255,255,255,0.07)', width: 280, height: 280, top: -80, right: -80 },
  brandCircle2: { position: 'absolute', borderRadius: '50%', background: 'rgba(255,255,255,0.07)', width: 180, height: 180, bottom: -50, left: -40 },
  brandContent: { position: 'relative', zIndex: 1 },
  brandTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.5rem' },
  brandTagline: { fontSize: '0.9rem', opacity: 0.9, fontStyle: 'italic', marginBottom: '1rem' },
  brandDesc: { fontSize: '0.85rem', opacity: 0.85, lineHeight: 1.6, maxWidth: 260, margin: '0 auto 1.5rem' },
  btnGhost: { display: 'inline-block', padding: '0.6rem 1.75rem', border: '2px solid #fff', borderRadius: 12, color: '#fff', background: 'transparent', fontWeight: 600, textDecoration: 'none', fontSize: '0.82rem' },
  formPanel: { flex: 1, padding: '2.5rem 2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflowY: 'auto' },
  formTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.6rem', fontWeight: 700, color: '#2D3436', marginBottom: '0.25rem' },
  formSubtitle: { color: '#636E72', fontSize: '0.88rem', marginBottom: '1.5rem' },
  errorBanner: { background: 'rgba(238,96,85,0.1)', border: '1px solid rgba(238,96,85,0.3)', borderRadius: 10, padding: '0.65rem 1rem', color: '#1A7F6E', fontSize: '0.83rem', marginBottom: '1rem' },
  successBanner: { background: 'rgba(96,211,148,0.1)', border: '1px solid rgba(96,211,148,0.3)', borderRadius: 10, padding: '0.65rem 1rem', color: '#1A7F6E', fontSize: '0.83rem', marginBottom: '1rem' },
  field: { marginBottom: 14 },
  label: { display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#2D3436', marginBottom: '0.35rem' },
  input: { width: '100%', minHeight: 44, padding: '0 0.875rem', border: '1.5px solid #F1F2F6', borderRadius: 11, fontSize: '0.88rem', background: '#F8FAFC', color: '#2D3436', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' },
  inputError: { borderColor: '#1A7F6E' },
  fieldError: { fontSize: '0.72rem', color: '#1A7F6E', marginTop: 3, display: 'block' },
  btnSubmit: { width: '100%', minHeight: 48, background: 'linear-gradient(135deg, #1A7F6E, #2196A6)', color: '#fff', border: 'none', borderRadius: 12, fontSize: '0.92rem', fontWeight: 600, cursor: 'pointer', marginTop: 20, fontFamily: 'inherit' },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  footer: { marginTop: 20, textAlign: 'center', fontSize: '0.85rem', color: '#636E72' },
  linkCoral: { color: '#1A7F6E', fontWeight: 600, textDecoration: 'none' },
};
