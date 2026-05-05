// pages/Dashboard.jsx
// HU08 - Visualización de Gastos: datos pasan mediante props a componentes
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GastosService } from '../services/gastos';
import { CatalogosService } from '../services/catalogos';
import { Utils } from '../services/utils';
import GastoCard from '../components/GastoCard';

export default function Dashboard() {
  const { session } = useAuth();
  const [periodo, setPeriodo] = useState('mes');

  // Calcular filtros según el período seleccionado
  const filtros = useMemo(() => {
    const now = new Date();
    if (periodo === 'semana') {
      const d = new Date(); d.setDate(d.getDate() - 7);
      return { fechaDesde: d.toISOString().split('T')[0], fechaHasta: Utils.todayISO() };
    }
    if (periodo === 'mes') {
      return { fechaDesde: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0], fechaHasta: Utils.todayISO() };
    }
    return {};
  }, [periodo]);

  // HU08 - Array de gastos que se pasará como prop a GastoCard
  const gastos = GastosService.getGastos(filtros);
  const totales = GastosService.calcularTotales(filtros);
  const gastosRecientes = gastos.slice(0, 5);

  // Top categorías para el resumen
  const topCats = Object.entries(totales.porCategoria)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 3);

  const handleEliminar = (id) => {
    if (window.confirm('¿Eliminar este gasto?')) {
      GastosService.deleteGasto(id);
      window.location.reload();
    }
  };

  const handleEditar = (gasto) => {
    // Navegar a gastos para editar
    window.location.href = '/gastos';
  };

  return (
    <div>
      {/* Saludo */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.5rem', fontWeight: 700, color: '#2D3436' }}>
          ¡Hola, {session.nombre?.split(' ')[0]}! 👋
        </h1>
        <p style={{ color: '#636E72', fontSize: '0.9rem' }}>Así van tus finanzas</p>
      </div>

      {/* Barra de presupuesto */}
      {session.presupuesto > 0 && (() => {
      const gastado = totales.total;
      const presupuesto = session.presupuesto;
       const porcentaje = Math.min((gastado / presupuesto) * 100, 100);
      const color = porcentaje < 60 ? '#1A7F6E' : porcentaje < 90 ? '#F39C12' : '#E74C3C';
      const mensaje =
      porcentaje < 60 ? '✅ Vas muy bien, sigue así.' :
      porcentaje < 90 ? '⚠️ Ya vas por más de la mitad, modera un poco.' :
      '🚨 Estás llegando al límite de tu presupuesto.';

  return (
    <div style={{ background: '#fff', borderRadius: 16, padding: '1.25rem', marginBottom: '1rem', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', border: `1px solid ${color}33` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#2D3436' }}>Presupuesto hormiga</span>
        <span style={{ fontSize: '0.82rem', color, fontWeight: 700 }}>{Math.round(porcentaje)}% usado</span>
      </div>

      {/* Barra */}
      <div style={{ height: 10, background: '#F1F2F6', borderRadius: 5, overflow: 'hidden', marginBottom: '0.6rem' }}>
        <div style={{
          height: '100%', width: `${porcentaje}%`,
          background: color, borderRadius: 5,
          transition: 'width 0.5s ease'
        }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#636E72', marginBottom: '0.5rem' }}>
        <span>Gastado: <strong style={{ color }}>{Utils.formatCurrency(gastado)}</strong></span>
        <span>Límite: <strong>{Utils.formatCurrency(presupuesto)}</strong></span>
      </div>

      <p style={{ fontSize: '0.8rem', color, fontWeight: 600 }}>{mensaje}</p>

      {session.salario > 0 && (
        <p style={{ fontSize: '0.75rem', color: '#636E72', marginTop: '0.4rem' }}>
          💡 Con tu salario de {Utils.formatCurrency(session.salario)}, lo recomendado es entre{' '}
          <strong>{Utils.formatCurrency(session.salario * 0.2)}</strong> y{' '}
          <strong>{Utils.formatCurrency(session.salario * 0.3)}</strong> mensuales.
        </p>
      )}
    </div>
    );
    })()}


      {/* Filtros de período */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {[['semana', '7 días'], ['mes', 'Este mes'], ['todos', 'Todo']].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setPeriodo(key)}
            style={{
              padding: '0.4rem 1rem', borderRadius: 20,
              background: periodo === key ? '#1A7F6E' : '#fff',
              color: periodo === key ? '#fff' : '#636E72',
              border: periodo === key ? 'none' : '1.5px solid #F1F2F6',
              fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tarjetas resumen */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <SummaryCard
          title="Total gastado"
          value={Utils.formatCurrency(totales.total)}
          color="#1A7F6E"
          bg="linear-gradient(135deg,#1A7F6E,#2196A6)"
          icon="💰"
          light
        />
        <SummaryCard title="Transacciones" value={totales.cantidad} color="#1A7F6E" bg="rgba(26,127,110,0.1)" icon="✅" />
        <SummaryCard title="Promedio por gasto" value={Utils.formatCurrency(totales.promedio)} color="#1A7F6E" bg="rgba(26,127,110,0.15)" icon="📊" />
      </div>

      {/* Layout principal */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem', alignItems: 'start' }}>
        {/* Actividad reciente */}
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <h2 style={styles.panelTitle}>Actividad reciente</h2>
            <Link to="/gastos" style={{ fontSize: '0.8rem', color: '#1A7F6E', fontWeight: 700, textDecoration: 'none' }}>
              Ver todo →
            </Link>
          </div>

          {gastosRecientes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#636E72' }}>
              <p>No hay gastos en este período.</p>
              <Link
                to="/gastos/nuevo"
                style={{ display: 'inline-block', marginTop: '1rem', padding: '0.6rem 1.5rem', background: '#1A7F6E', color: '#fff', borderRadius: 10, textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem' }}
              >
                Registrar primer gasto
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {/* HU08: gastos pasados como props a GastoCard */}
              {gastosRecientes.map((gasto) => (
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

        {/* Top categorías */}
        <div style={styles.panel}>
          <h2 style={{ ...styles.panelTitle, marginBottom: '1rem' }}>Top categorías</h2>
          {topCats.length === 0 ? (
            <p style={{ color: '#636E72', fontSize: '0.85rem' }}>Sin datos.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {topCats.map(([id, data], idx) => {
                const nombre = CatalogosService.getNombreById('categorias', id);
                const icono = CatalogosService.getIconoById('categorias', id);
                const max = topCats[0][1].total;
                const pct = Math.round((data.total / max) * 100);
                return (
                  <div key={id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 4 }}>
                      <span style={{ fontWeight: 600 }}>{idx + 1}. {icono} {nombre}</span>
                      <span style={{ color: '#1A7F6E', fontWeight: 700 }}>{Utils.formatCurrency(data.total)}</span>
                    </div>
                    <div style={{ height: 6, background: '#F1F2F6', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg,#1A7F6E,#2196A6)', borderRadius: 3 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Acceso rápido */}
          <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#FFFBF9', borderRadius: 12, border: '1px dashed #F1F2F6', textAlign: 'center' }}>
            <p style={{ fontSize: '0.8rem', color: '#636E72', marginBottom: '0.75rem' }}>¿Nuevo gasto hoy?</p>
            <Link
              to="/gastos/nuevo"
              style={{ display: 'block', padding: '0.6rem', background: '#1A7F6E', color: '#fff', borderRadius: 10, textDecoration: 'none', fontWeight: 600, fontSize: '0.83rem' }}
            >
              + Registrar gasto
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// Componente de tarjeta de resumen — recibe datos por props
function SummaryCard({ title, value, color, bg, icon, light }) {
  return (
    <div
      style={{
        background: bg,
        borderRadius: 16,
        padding: '1.25rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
      }}
    >
      <div style={{ width: 42, height: 42, borderRadius: 12, background: light ? 'rgba(255,255,255,0.2)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: light ? 'rgba(255,255,255,0.8)' : '#636E72', marginBottom: 2 }}>
          {title}
        </div>
        <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.35rem', fontWeight: 800, color: light ? '#fff' : color }}>
          {value}
        </div>
      </div>
    </div>
  );
}

const styles = {
  panel: { background: '#fff', borderRadius: 16, padding: '1.25rem', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', border: '1px solid #F1F2F6' },
  panelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  panelTitle: { fontFamily: "'Poppins', sans-serif", fontSize: '1rem', fontWeight: 700, color: '#2D3436' },
};
