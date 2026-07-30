import React from 'react';
import { NavLink } from 'react-router-dom';
import { Cpu } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="navbar">
      <NavLink to="/" className="nav-brand">
        <Cpu size={32} />
        PCB AI
      </NavLink>
      
      <div className="nav-links">
        <NavLink 
          to="/" 
          className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
        >
          Diagnostics
        </NavLink>
        
        <NavLink 
          to="/training" 
          className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
        >
          Knowledge Base
        </NavLink>
      </div>
    </nav>
  );
}
