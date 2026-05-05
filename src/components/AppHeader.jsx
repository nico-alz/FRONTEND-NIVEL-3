// components/AppHeader.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AppHeader({ onMenuClick }) {
  const { session, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const avatarSrc =
  session.avatar ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(session.nombre || 'U')}&background=1A7F6E&color=fff`;

  // HU10 - Cierre de sesión
  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="app-header">
      <button className="burger-btn" onClick={onMenuClick}>
        &#9776;
      </button>

      <div style={{ flex: 1 }} />

      <div className="header-actions">
        <div className="user-profile" onClick={() => setDropdownOpen((o) => !o)}>
          <img src={avatarSrc} alt={session.nombre} className="avatar" />
          <span className="user-name">{session.nombre}</span>

          {dropdownOpen && (
            <div className="user-dropdown show">
              <button className="dropdown-item" onClick={() => { navigate('/perfil'); setDropdownOpen(false); }}>
                Mi Cuenta
              </button>
              <div className="dropdown-divider" />
              {/* HU10 */}
              <button className="dropdown-item danger" onClick={handleLogout}>
                Cerrar Sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
