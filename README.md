# 🍪 Migaja — App de Gastos Hormiga
### Proyecto Integrador — Segundo Entregable | CESDE | Front-End II

## ✨ Historias de Usuario implementadas

| HU | Descripción | Estado |
|----|-------------|--------|
| HU05 | Registro de usuario (nombres, tipoDocumento, documento, edad) | ✅ |
| HU06 | Inicio de sesión con documento o correo | ✅ |
| HU07 | Rutas protegidas — redirige a Login si no hay sesión | ✅ |
| HU08 | Visualización de gastos con listado dinámico y props | ✅ |
| HU09 | Registro de gasto con formularios controlados (useState) | ✅ |
| HU10 | Cierre de sesión seguro | ✅ |
| HU12 | Documentación técnica | ✅ |

## 🗺️ Mapa de Rutas

```
/login            → Login (pública)
/register         → Registro (pública)
/dashboard        → Panel principal (privada)
/gastos           → Historial de gastos (privada)
/gastos/nuevo     → Formulario nuevo gasto (privada)
/categorias       → Gestión de categorías (privada)
/comercios        → Gestión de comercios (privada)
/medios-pago      → Gestión de medios de pago (privada)
/perfil           → Perfil y configuración + Logout (privada)
*                 → Redirige a /login
```

## 🔒 Lógica de Protección de Rutas (HU07)

Implementada en `components/ProtectedRoute.jsx`. Si el usuario intenta acceder manualmente a cualquier ruta privada sin sesión activa, el sistema lo redirige automáticamente a `/login` usando `<Navigate replace />`.

## 🏗️ Arquitectura

```
src/
├── services/           ← Mocks / datos simulados (centralizado)
│   ├── storage.js
│   ├── auth.js
│   ├── gastos.js
│   ├── catalogos.js
│   └── utils.js
├── context/
│   └── AuthContext.jsx ← Estado global de sesión
├── components/
│   ├── ProtectedRoute.jsx
│   ├── AppLayout.jsx
│   ├── Sidebar.jsx
│   ├── AppHeader.jsx
│   ├── GastoCard.jsx
│   └── CatalogoPage.jsx
└── pages/
    ├── Login.jsx / Register.jsx
    ├── Dashboard.jsx / Gastos.jsx
    ├── Categorias.jsx / Comercios.jsx / MediosPago.jsx
    └── Perfil.jsx
```

## 🚀 Instalación

```bash
npm install
npm run dev
# Abrir http://localhost:5173
```

### Dependencias instaladas

| Paquete | Uso |
|---------|-----|
| `react` + `react-dom` | UI |
| `react-router-dom` | Navegación dinámica y rutas protegidas |
| `vite` | Bundler |

## 🔮 Preparación para Momento 3

Toda la lógica de datos está en `services/`. En el Momento 3 solo se agrega `useEffect` para reemplazar localStorage por llamadas reales a la API, sin cambiar la arquitectura de componentes.

---

*Desarrollado para Front-End II — CESDE 🍪*
