import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Loader2, ShieldCheck, Cpu, Zap, Activity, ArrowRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import '../index.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  
  // Mouse tracking state for 3D PCB
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e) => {
    // Calculate relative mouse position (-1 to 1)
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    setMousePos({ x, y });
  };

  const { login, user } = useContext(AuthContext);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await login(username, password, () => setIsExiting(true));

    if (!result.success) {
      setError(result.message);
      setIsLoading(false);
    }
  };

  return (
    <div className={isExiting ? 'animate-exit' : ''}>
      <style>{`
        body { margin: 0; min-height: 100vh; background-color: #F4EBE1; font-family: 'Inter', sans-serif; overflow-x: hidden; }
        
        .landing-nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          padding: 24px 48px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          z-index: 40;
          backdrop-filter: blur(10px);
          background: rgba(244, 235, 225, 0.8);
          border-bottom: 1px solid rgba(0,0,0,0.05);
        }

        .landing-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 20px;
          font-weight: 800;
          color: #1C1C1C;
          letter-spacing: -0.02em;
        }

        .sign-in-btn {
          padding: 12px 24px;
          background: #1C1C1C;
          color: #FFFFFF;
          border: none;
          border-radius: 9999px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .sign-in-btn:hover {
          background: #333333;
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(0,0,0,0.1);
        }

        .hero-section {
          min-height: 100vh;
          display: flex;
          align-items: center;
          padding: 120px 48px 48px 48px;
          max-width: 1400px;
          margin: 0 auto;
          position: relative;
        }

        .hero-content {
          flex: 1;
          max-width: 600px;
          position: relative;
          z-index: 10;
        }

        .hero-title {
          font-size: 64px;
          font-weight: 800;
          line-height: 1.1;
          color: #1C1C1C;
          margin: 0 0 24px 0;
          letter-spacing: -0.03em;
        }

        .hero-subtitle {
          font-size: 20px;
          color: #374151;
          line-height: 1.6;
          margin: 0 0 40px 0;
          font-weight: 500;
        }

        .feature-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-top: 64px;
        }

        .feature-item {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .feature-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 20px rgba(0,0,0,0.03);
          color: #2ECC71;
          flex-shrink: 0;
        }

        .hero-visual {
          flex: 1;
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .visual-circle {
          width: 600px;
          height: 600px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(46, 204, 113, 0.4) 0%, rgba(52, 211, 153, 0) 70%);
          position: absolute;
          filter: blur(50px);
          z-index: 0;
          animation: pulseGlow 5s ease-in-out infinite;
        }

        .visual-card {
          width: 100%;
          max-width: 460px;
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(20px);
          border-radius: 32px;
          padding: 40px;
          box-shadow: 0 30px 60px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(255,255,255,0.5);
          position: relative;
          z-index: 1;
          transform: rotate(2deg);
          transition: transform 0.5s ease;
        }

        /* Dynamic Circuit Animations */
        @keyframes flowData {
          0% { stroke-dashoffset: 100; opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { stroke-dashoffset: -100; opacity: 0; }
        }
        
        @keyframes pulseChip {
          0%, 100% { transform: scale(1); box-shadow: 0 0 15px rgba(46, 204, 113, 0.2); }
          50% { transform: scale(1.05); box-shadow: 0 0 30px rgba(46, 204, 113, 0.6); }
        }
        
        @keyframes floatCircuit {
          0% { transform: translateY(0) rotateX(25deg) rotateY(-20deg) rotateZ(0deg); }
          25% { transform: translateY(-30px) rotateX(35deg) rotateY(-10deg) rotateZ(4deg); }
          50% { transform: translateY(-10px) rotateX(15deg) rotateY(-30deg) rotateZ(-2deg); }
          75% { transform: translateY(-40px) rotateX(28deg) rotateY(-15deg) rotateZ(6deg); }
          100% { transform: translateY(0) rotateX(25deg) rotateY(-20deg) rotateZ(0deg); }
        }

        @keyframes pulseGlow {
          0%, 100% { opacity: 0.3; transform: scale(0.9); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }

        @keyframes slowBlink {
          0%, 100% { opacity: 0.2; transform: translateZ(-30px) scale(0.95); }
          50% { opacity: 0.7; transform: translateZ(-30px) scale(1.05); }
        }

        .animated-circuit-container {
          width: 100%;
          height: 500px;
          perspective: 1200px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 10;
        }

        .circuit-board {
          width: 400px;
          height: 400px;
          /* Authentic FR4 Solder Mask Green */
          background-color: #0E5A3A;
          background-image: 
            /* Copper fill hash pattern */
            repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 8px),
            /* Subtle fiberglass grid */
            linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
          background-size: 100% 100%, 15px 15px, 15px 15px;
          border-radius: 12px; /* PCBs usually have slightly rounded but mostly sharp corners */
          /* Exposed fiberglass edge */
          border: 3px solid #C4C4C4;
          box-shadow: 20px 20px 60px rgba(0,0,0,0.15), inset 0 0 10px rgba(0,0,0,0.5);
          position: relative;
          transform-style: preserve-3d;
          transition: transform 0.1s ease-out;
        }

        /* Pulsing green underglow behind the PCB */
        .circuit-board::after {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          border-radius: 12px;
          background: #2ECC71;
          filter: blur(40px);
          z-index: -1;
          animation: slowBlink 4s ease-in-out infinite;
        }
        
        /* Silkscreen text (White markings on PCB) */
        .circuit-board::before {
          content: 'REV 3.0 / AI-CORE';
          position: absolute;
          top: 24px;
          left: 50px;
          color: rgba(255,255,255,0.85);
          font-family: monospace;
          font-size: 14px;
          font-weight: bold;
          letter-spacing: 2px;
        }

        /* PCB Mounting holes with silver plating */
        .pcb-hole {
          position: absolute;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #111; /* See through */
          border: 4px solid #E0E0E0; /* Silver solder ring */
          box-shadow: inset 0 3px 6px rgba(0,0,0,0.9), 0 0 0 1px #0A402A;
        }
        
        .circuit-trace {
          position: absolute;
          /* Exposed Copper Wiring */
          background: linear-gradient(90deg, #D98242, #C87B41);
          box-shadow: 1px 1px 2px rgba(0,0,0,0.5);
          border-radius: 0;
        }
        
        /* Tiny SMD Resistors (Black with silver caps) */
        .smd-resistor {
          position: absolute;
          width: 14px;
          height: 8px;
          background: #111;
          border-left: 3px solid #C0C0C0;
          border-right: 3px solid #C0C0C0;
          box-shadow: 2px 2px 5px rgba(0,0,0,0.6);
        }
        
        .smd-resistor::after {
          content: '103';
          color: rgba(255,255,255,0.8);
          font-size: 5px;
          font-family: monospace;
          position: absolute;
          top: 1px; left: 1px;
        }

        /* Tiny SMD Capacitors (Beige/Brown with silver caps) */
        .smd-cap {
          position: absolute;
          width: 16px;
          height: 10px;
          background: #B38659;
          border-left: 3px solid #D1D5DB;
          border-right: 3px solid #D1D5DB;
          box-shadow: 2px 2px 5px rgba(0,0,0,0.6);
        }

        /* Golden Copper Vias (Small holes between layers) */
        .copper-via {
          position: absolute;
          width: 8px;
          height: 8px;
          background: #0A402A; /* See through to substrate */
          border: 2px solid #C87B41; /* Copper ring */
          border-radius: 50%;
          box-shadow: inset 1px 1px 3px rgba(0,0,0,0.9), 1px 1px 1px rgba(0,0,0,0.3);
        }
        
        .trace-data {
          position: absolute;
          background: #2ECC71;
          box-shadow: 0 0 12px #2ECC71, 0 0 20px #2ECC71;
          border-radius: 2px;
          animation: flowData linear infinite;
        }

        .circuit-chip {
          position: absolute;
          background: #1A1A1A; /* Black epoxy resin package */
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #2ECC71;
          animation: pulseChip 3s infinite;
          /* Chip shadow */
          box-shadow: 5px 5px 15px rgba(0,0,0,0.6);
        }

        /* Silkscreen Labels for chips */
        .circuit-chip::after {
          content: attr(data-label);
          position: absolute;
          bottom: -20px;
          left: 50%;
          transform: translateX(-50%);
          color: rgba(255,255,255,0.8);
          font-family: monospace;
          font-size: 10px;
          font-weight: bold;
          white-space: nowrap;
        }

        .chip-main {
          width: 100px;
          height: 100px;
          top: 50%;
          left: 50%;
          margin-top: -50px;
          margin-left: -50px;
          z-index: 2;
        }
        
        .chip-small-1 { width: 40px; height: 40px; top: 15%; left: 15%; }
        .chip-small-2 { width: 50px; height: 30px; top: 20%; right: 15%; }
        .chip-small-3 { width: 30px; height: 50px; bottom: 15%; left: 25%; }
        .chip-small-4 { width: 45px; height: 45px; bottom: 20%; right: 20%; }
        
        /* Silver SMD Pins */
        .chip-pin {
          position: absolute;
          background: #C0C0C0; /* Silver tin solder */
          box-shadow: 1px 1px 2px rgba(0,0,0,0.5);
        }
        
        /* Modal Styles */
        .modal-overlay {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(244, 235, 225, 0.8);
          backdrop-filter: blur(8px);
          display: flex; justify-content: center; align-items: center;
          z-index: 100;
          opacity: 0; pointer-events: none; transition: all 0.4s ease;
        }
        .modal-overlay.active { opacity: 1; pointer-events: all; }
        
        .login-card {
          background: #FFFFFF; border-radius: 24px; padding: 48px; width: 100%; max-width: 420px;
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.05);
          position: relative;
          transform: translateY(40px) scale(0.95); transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
          opacity: 0;
        }
        .modal-overlay.active .login-card {
          transform: translateY(0) scale(1);
          opacity: 1;
        }

        .close-btn {
          position: absolute;
          top: 24px;
          right: 24px;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #F3F4F6;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6B7280;
          cursor: pointer;
          transition: all 0.2s;
        }

        .close-btn:hover {
          background: #E5E7EB;
          color: #1C1C1C;
        }

        .input-field {
          width: 100%;
          padding: 16px 24px;
          border: 1px solid #E5E7EB;
          border-radius: 9999px;
          background-color: #F9F9F9;
          font-size: 15px;
          font-family: inherit;
          color: #1C1C1C;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .input-field:focus {
          border-color: #2ECC71;
          background-color: #FFFFFF;
        }

        .input-field::placeholder {
          color: #9CA3AF;
        }

        .submit-btn {
          width: 100%;
          padding: 16px 24px;
          background: #2ECC71;
          color: #FFFFFF;
          border: none;
          border-radius: 9999px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s, transform 0.1s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        .submit-btn:hover:not(:disabled) {
          background: #27AE60;
          transform: translateY(-1px);
        }

        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
      `}</style>

      {/* Navigation */}
      <nav className="landing-nav">
        <div className="landing-logo">
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#2ECC71', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Cpu size={20} color="#FFF" />
          </div>
          PCB AI Diagnostics
        </div>
      </nav>

      {/* Hero Section */}
      <div className="hero-section" onMouseMove={handleMouseMove}>
        <div className="hero-content">
          <h1 className="hero-title">
            Intelligent PCB <br />
            <span style={{ color: '#2ECC71' }}>Fault Diagnostics.</span>
          </h1>
          <p className="hero-subtitle">
            Upload Pick & Place data, map physical boards with AI, and instantly trace circuit failures to exact components. Built for modern hardware engineering teams.
          </p>

          {user ? (
            <button className="sign-in-btn" style={{ padding: '16px 32px', fontSize: '16px' }} onClick={() => navigate(user.role === 'ROLE_ADMIN' ? '/training' : '/tech')}>
              Go to Dashboard
            </button>
          ) : (
            <button className="sign-in-btn" style={{ padding: '16px 32px', fontSize: '16px' }} onClick={() => setShowLoginModal(true)}>
              Engineer Login
            </button>
          )}

          <div className="feature-grid">
            <div className="feature-item">
              <div className="feature-icon"><Zap size={24} /></div>
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: '700', color: '#1C1C1C' }}>Instant Analysis</h4>
                <p style={{ margin: 0, fontSize: '13px', color: '#6B7280', lineHeight: '1.5' }}>Process testing logs and find shorts in milliseconds.</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon"><Activity size={24} /></div>
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: '700', color: '#1C1C1C' }}>Visual Mapping</h4>
                <p style={{ margin: 0, fontSize: '13px', color: '#6B7280', lineHeight: '1.5' }}>Auto-calibrate physical coordinates from Altium exports.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-visual" style={{
            flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center',
            perspective: '1200px'
          }}>
            <div className="circuit-board" style={{
              transform: showLoginModal 
                ? `rotateX(65deg) rotateY(0deg) rotateZ(-40deg) translateZ(-200px) translateX(200px)`
                : `rotateX(${25 + mousePos.y * 15}deg) rotateY(${-20 + mousePos.x * 20}deg) rotateZ(${0 + mousePos.x * 5}deg) translateY(${mousePos.y * -15}px)`,
              transition: showLoginModal ? 'transform 1s cubic-bezier(0.16, 1, 0.3, 1)' : 'transform 0.1s ease-out'
            }}>

              <div className="pcb-hole" style={{ top: '16px', left: '16px' }} />
              <div className="pcb-hole" style={{ top: '16px', right: '16px' }} />
              <div className="pcb-hole" style={{ bottom: '16px', left: '16px' }} />
              <div className="pcb-hole" style={{ bottom: '16px', right: '16px' }} />

              {/* Traces */}
              <div className="circuit-trace" style={{ width: '4px', height: '120px', top: '25%', left: '20%' }}>
                <div className="trace-data" style={{ width: '100%', height: '20px', top: 0, left: 0, animationDuration: '2s', animationDelay: '0s' }} />
              </div>
              <div className="circuit-trace" style={{ width: '140px', height: '4px', top: '25%', left: '20%' }}>
                <div className="trace-data" style={{ width: '20px', height: '100%', top: 0, left: 0, animationDuration: '2.5s', animationDelay: '0.5s' }} />
              </div>
              <div className="circuit-trace" style={{ width: '4px', height: '150px', bottom: '25%', right: '25%' }}>
                <div className="trace-data" style={{ width: '100%', height: '20px', bottom: 0, left: 0, animationDuration: '1.8s', animationDelay: '1s' }} />
              </div>
              <div className="circuit-trace" style={{ width: '120px', height: '4px', bottom: '25%', left: '30%' }}>
                <div className="trace-data" style={{ width: '20px', height: '100%', top: 0, left: 0, animationDuration: '2.2s', animationDelay: '0.3s' }} />
              </div>
              <div className="circuit-trace" style={{ width: '4px', height: '180px', top: '15%', right: '35%' }}>
                <div className="trace-data" style={{ width: '100%', height: '20px', top: 0, left: 0, animationDuration: '3s', animationDelay: '1.5s' }} />
              </div>

              {/* Copper Vias (Endpoints of traces) */}
              <div className="copper-via" style={{ top: '24%', left: '19.5%' }} />
              <div className="copper-via" style={{ top: '55%', left: '19.5%' }} />
              <div className="copper-via" style={{ bottom: '24%', right: '24.5%' }} />
              <div className="copper-via" style={{ bottom: '24%', left: '29.5%' }} />
              <div className="copper-via" style={{ top: '14%', right: '34.5%' }} />

              {/* Extra routing traces to make it look dense */}
              <div className="circuit-trace" style={{ width: '80px', height: '2px', top: '40%', right: '15%' }} />
              <div className="circuit-trace" style={{ width: '2px', height: '60px', top: '40%', right: '15%' }} />
              <div className="circuit-trace" style={{ width: '60px', height: '2px', bottom: '20%', right: '40%' }} />

              {/* SMD Resistors & Capacitors */}
              <div className="smd-resistor" style={{ top: '35%', left: '25%', transform: 'rotate(90deg)' }} />
              <div className="smd-resistor" style={{ top: '38%', left: '25%', transform: 'rotate(90deg)' }} />
              <div className="smd-resistor" style={{ top: '41%', left: '25%', transform: 'rotate(90deg)' }} />

              <div className="smd-cap" style={{ top: '65%', right: '35%' }} />
              <div className="smd-cap" style={{ top: '65%', right: '40%' }} />

              <div className="smd-resistor" style={{ top: '15%', right: '45%' }} />
              <div className="smd-cap" style={{ top: '15%', right: '50%' }} />

              <div className="smd-resistor" style={{ bottom: '30%', left: '45%' }} />
              <div className="smd-resistor" style={{ bottom: '30%', left: '50%' }} />

              {/* Central Main CPU */}
              <div className="circuit-chip chip-main" data-label="CPU_CORE">
                <Cpu size={40} />
                {/* CPU Pins */}
                <div className="chip-pin" style={{ width: '80%', height: '4px', top: '-6px', left: '10%' }} />
                <div className="chip-pin" style={{ width: '80%', height: '4px', bottom: '-6px', left: '10%' }} />
                <div className="chip-pin" style={{ height: '80%', width: '4px', top: '10%', left: '-6px' }} />
                <div className="chip-pin" style={{ height: '80%', width: '4px', top: '10%', right: '-6px' }} />
              </div>

              {/* Peripheral Chips */}
              <div className="circuit-chip chip-small-1" data-label="RAM_1">
                <Zap size={16} />
              </div>
              <div className="circuit-chip chip-small-2" data-label="MEM_A">
                <Activity size={16} />
              </div>
              <div className="circuit-chip chip-small-3" style={{ animationDelay: '1s' }} data-label="U3_CTRL">
              </div>
              <div className="circuit-chip chip-small-4" style={{ animationDelay: '2s' }} data-label="SECURE">
                <ShieldCheck size={20} />
              </div>

            </div>
          </div>
        </div>

      {/* Footer */}
      <footer style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: '24px 48px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderTop: '1px solid rgba(0,0,0,0.05)',
        background: 'transparent',
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6B7280', fontSize: '13px', fontWeight: '500' }}>
          <Cpu size={14} />
          <span>© {new Date().getFullYear()} PCB AI Diagnostics. All rights reserved. Engineered by public static void sleep.</span>
        </div>
        <div style={{ display: 'flex', gap: '24px' }}>
          <a href="#" style={{ color: '#6B7280', textDecoration: 'none', fontSize: '13px', fontWeight: '500', transition: 'color 0.2s' }} onMouseOver={e => e.target.style.color = '#1C1C1C'} onMouseOut={e => e.target.style.color = '#6B7280'}>Documentation</a>
          <a href="#" style={{ color: '#6B7280', textDecoration: 'none', fontSize: '13px', fontWeight: '500', transition: 'color 0.2s' }} onMouseOver={e => e.target.style.color = '#1C1C1C'} onMouseOut={e => e.target.style.color = '#6B7280'}>API Reference</a>
          <a href="#" style={{ color: '#6B7280', textDecoration: 'none', fontSize: '13px', fontWeight: '500', transition: 'color 0.2s' }} onMouseOver={e => e.target.style.color = '#1C1C1C'} onMouseOut={e => e.target.style.color = '#6B7280'}>System Status</a>
        </div>
      </footer>
      {/* Login Modal Overlay */}
      <div className={`modal-overlay ${showLoginModal ? 'active' : ''}`}>
        <div className="login-card">
          <button className="close-btn" onClick={() => setShowLoginModal(false)}>
            <X size={20} />
          </button>

          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ display: 'inline-flex', padding: '12px', borderRadius: '12px', background: '#F3F4F6', marginBottom: '16px' }}>
              <ShieldCheck size={28} color="#111111" />
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#111111', margin: '0 0 8px 0', letterSpacing: '-0.01em' }}>
              Secure Access
            </h2>
            <p style={{ fontSize: '15px', color: '#6B7280', margin: 0 }}>
              Sign in to the diagnostic engine.
            </p>
          </div>

          {error && (
            <div style={{ marginBottom: '24px', padding: '12px 16px', backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', color: '#DC2626', borderRadius: '8px', fontSize: '14px', fontWeight: '500', textAlign: 'center' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field"
                placeholder="Enter username"
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
                required
              />
            </div>

            <div style={{ marginTop: '4px' }}>
              <button type="submit" disabled={isLoading} className="submit-btn">
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  'Access System'
                )}
              </button>
            </div>
          </form>

          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: '#9CA3AF', margin: 0 }}>
              Demo: admin / password
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
