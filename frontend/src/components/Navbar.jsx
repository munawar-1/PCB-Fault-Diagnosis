import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  return (
    <>
      <style>{`
        .organic-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px 64px;
          background-color: transparent;
          font-family: 'Poppins', 'Inter', sans-serif;
        }
        .organic-brand {
          font-weight: 800;
          font-size: 24px;
          text-decoration: none;
          color: #1C1C1C;
          display: flex;
          align-items: center;
          gap: 12px;
          letter-spacing: -0.02em;
        }
        .organic-links {
          display: flex;
          gap: 48px; /* Widely spaced links */
          align-items: center;
        }
        .organic-link {
          font-weight: 600;
          font-size: 16px;
          text-decoration: none;
          color: #6B6B6B;
          transition: color 0.2s;
        }
        .organic-link:hover {
          color: #1C1C1C;
        }
        .organic-link.active {
          color: #1C1C1C;
        }
        .organic-logout {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          background-color: #FFFFFF;
          color: #1C1C1C;
          border: 1px solid #E5E7EB;
          border-radius: 9999px; /* Pill-shaped */
          font-weight: 600;
          font-size: 15px;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 4px 12px rgba(0,0,0,0.03);
        }
        .organic-logout:hover {
          background-color: #FAFAFA;
          border-color: #1C1C1C;
          transform: translateY(-1px);
        }
      `}</style>

      <nav className="organic-nav">
        <NavLink to="/" className="organic-brand stagger-sidebar">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2ECC71" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect>
            <rect x="9" y="9" width="6" height="6"></rect>
            <line x1="9" y1="1" x2="9" y2="4"></line>
            <line x1="15" y1="1" x2="15" y2="4"></line>
            <line x1="9" y1="20" x2="9" y2="23"></line>
            <line x1="15" y1="20" x2="15" y2="23"></line>
            <line x1="20" y1="9" x2="23" y2="9"></line>
            <line x1="20" y1="14" x2="23" y2="14"></line>
            <line x1="1" y1="9" x2="4" y2="9"></line>
            <line x1="1" y1="14" x2="4" y2="14"></line>
          </svg>
          PCB AI
        </NavLink>
        
        <div className="organic-links stagger-header">
          {user && user.role !== 'ROLE_ADMIN' && (
            <NavLink 
              to="/tech" 
              className={({ isActive }) => isActive ? "organic-link active" : "organic-link"}
            >
              Diagnostics
            </NavLink>
          )}
          
          {user && user.role === 'ROLE_ADMIN' && (
            <>
              <NavLink 
                to="/training" 
                className={({ isActive }) => isActive ? "organic-link active" : "organic-link"}
              >
                Knowledge Base
              </NavLink>
              <NavLink 
                to="/mapper" 
                className={({ isActive }) => isActive ? "organic-link active" : "organic-link"}
              >
                Interactive Mapper
              </NavLink>
              <NavLink 
                to="/admin/users" 
                className={({ isActive }) => isActive ? "organic-link active" : "organic-link"}
              >
                Users
              </NavLink>
            </>
          )}

          {user && (
            <NavLink 
              to="/leaderboard" 
              className={({ isActive }) => isActive ? "organic-link active" : "organic-link"}
            >
              Leaderboard
            </NavLink>
          )}

          {user && (
            <button
              onClick={logout}
              className="organic-logout"
              title="Logout"
            >
              <LogOut size={18} color="#6B6B6B" />
              <span>{user.username}</span>
            </button>
          )}
        </div>
      </nav>
    </>
  );
}
