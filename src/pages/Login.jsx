// pages/Login.jsx
// HU06 - Inicio de Sesión con documento
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // useState para el control del formulario (requisito técnico)
  const [form, setForm] = useState({ emailOrDoc: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Limpiar error del campo al modificar
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.emailOrDoc.trim()) errs.emailOrDoc = 'Ingresa tu correo o número de documento.';
    if (!form.password) errs.password = 'La contraseña es obligatoria.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    // Pequeño delay para UX
    await new Promise((r) => setTimeout(r, 400));
    const result = login(form.emailOrDoc.trim(), form.password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard', { replace: true });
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
            <h2 style={styles.brandTitle}>Controla tus gastos hormiga</h2>
            <p style={styles.brandTagline}>Cada migaja cuenta.</p>
            <p style={styles.brandDesc}>Registra esos pequeños gastos diarios que poco a poco drenan tu presupuesto.</p>
            <Link to="/register" style={styles.btnGhost}>Crear cuenta</Link>
          </div>
        </div>

        {/* Panel del formulario */}
        <div style={styles.formPanel}>
          <h1 style={styles.formTitle}>Iniciar sesión</h1>
          <p style={styles.formSubtitle}>Continúa gestionando tus finanzas.</p>

          {errors.general && (
            <div style={styles.errorBanner}>{errors.general}</div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div style={styles.field}>
              <label style={styles.label}>Correo o número de documento</label>
              <input
                type="text"
                name="emailOrDoc"
                value={form.emailOrDoc}
                onChange={handleChange}
                placeholder="tu@email.com o tu documento"
                style={{ ...styles.input, ...(errors.emailOrDoc ? styles.inputError : {}) }}
                autoComplete="username"
              />
              {errors.emailOrDoc && <span style={styles.fieldError}>{errors.emailOrDoc}</span>}
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Contraseña</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Tu contraseña"
                style={{ ...styles.input, ...(errors.password ? styles.inputError : {}) }}
                autoComplete="current-password"
              />
              {errors.password && <span style={styles.fieldError}>{errors.password}</span>}
            </div>

            <button type="submit" disabled={loading} style={{ ...styles.btnSubmit, ...(loading ? styles.btnDisabled : {}) }}>
              {loading ? 'Iniciando...' : 'Iniciar sesión'}
            </button>
          </form>

          <p style={styles.footer}>
            ¿No tienes cuenta?{' '}
            <Link to="/register" style={styles.linkCoral}>Crea una</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #f6f7f9, #e9edf2)',
    padding: '1.5rem',
  },
  card: {
    width: '100%',
    maxWidth: 900,
    borderRadius: 18,
    display: 'flex',
    overflow: 'hidden',
    boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
    background: '#fff',
  },
  brandPanel: {
    flex: '0 0 42%',
    background: 'linear-gradient(145deg, #1A7F6E 0%, #2196A6 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    padding: '3rem 2.5rem',
    textAlign: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  brandCircle1: {
    position: 'absolute', borderRadius: '50%', background: 'rgba(255,255,255,0.07)',
    width: 280, height: 280, top: -80, right: -80,
  },
  brandCircle2: {
    position: 'absolute', borderRadius: '50%', background: 'rgba(255,255,255,0.07)',
    width: 180, height: 180, bottom: -50, left: -40,
  },
  brandContent: { position: 'relative', zIndex: 1 },
  brandTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' },
  brandTagline: { fontSize: '0.9rem', opacity: 0.9, fontStyle: 'italic', marginBottom: '1.5rem' },
  brandDesc: { fontSize: '0.88rem', opacity: 0.85, lineHeight: 1.6, maxWidth: 280, margin: '0 auto 1.5rem' },
  btnGhost: {
    display: 'inline-block', padding: '0.7rem 2rem', border: '2px solid #fff',
    borderRadius: 12, color: '#fff', background: 'transparent',
    fontWeight: 600, cursor: 'pointer', textDecoration: 'none', fontSize: '0.82rem',
  },
  formPanel: { flex: 1, padding: '3.5rem 3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  formTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1.85rem', fontWeight: 700, color: '#2D3436', marginBottom: '0.35rem' },
  formSubtitle: { color: '#636E72', fontSize: '0.9rem', marginBottom: '2rem' },
  errorBanner: { background: 'rgba(238,96,85,0.1)', border: '1px solid rgba(238,96,85,0.3)', borderRadius: 10, padding: '0.75rem 1rem', color: '#EE6055', fontSize: '0.85rem', marginBottom: '1rem' },
  field: { marginBottom: 18 },
  label: { display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#2D3436', marginBottom: '0.4rem' },
  input: {
    width: '100%', minHeight: 48, padding: '0 1rem',
    border: '1.5px solid #F1F2F6', borderRadius: 11, fontSize: '0.92rem',
    background: '#F8FAFC', color: '#2D3436', outline: 'none',
    fontFamily: 'inherit', boxSizing: 'border-box',
  },
  inputError: { borderColor: '#1A7F6E', boxShadow: '0 0 0 4px rgba(26,127,110,0.08)' },
  fieldError: { fontSize: '0.75rem', color: '#1A7F6E', marginTop: '0.3rem', display: 'block' },
  btnSubmit: {
    width: '100%', minHeight: 50, background: 'linear-gradient(135deg, #1A7F6E, #2196A6)',
    color: '#fff', border: 'none', borderRadius: 12, fontSize: '0.95rem', fontWeight: 600,
    cursor: 'pointer', marginTop: 24, fontFamily: 'inherit',
  },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  footer: { marginTop: 24, textAlign: 'center', fontSize: '0.88rem', color: '#636E72' },
  linkCoral: { color: '#1A7F6E', fontWeight: 600, textDecoration: 'none' },
};
