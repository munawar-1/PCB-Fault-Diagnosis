import React, { useState, useEffect, useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { Cpu, Sun, Moon, LogOut } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('pcb_theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pcb_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <nav className="navbar">
      <NavLink to="/" className="nav-brand">
        <Cpu size={32} />
        PCB AI
      </NavLink>
      
      <div className="nav-links" style={{ alignItems: 'center' }}>
        
        {user && user.role !== 'ROLE_ADMIN' && (
          <NavLink 
            to="/" 
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            Diagnostics
          </NavLink>
        )}
        
        {user && user.role === 'ROLE_ADMIN' && (
          <NavLink 
            to="/training" 
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            Knowledge Base
          </NavLink>
        )}

        <button
          onClick={toggleTheme}
          className="pill-button btn-secondary"
          style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={18} color="#fbbf24" /> : <Moon size={18} color="#6366f1" />}
          <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>

        {user && (
          <button
            onClick={logout}
            className="pill-button"
            style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', backgroundColor: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)' }}
            title="Logout"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        )}
      </div>
    </nav>
  );
}
