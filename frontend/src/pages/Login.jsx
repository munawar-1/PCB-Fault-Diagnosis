import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Loader2, ShieldCheck } from 'lucide-react';
import '../index.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await login(username, password);
    
    if (!result.success) {
      setError(result.message);
      setIsLoading(false);
    }
  };

  return (
    <>
      <style>{`
        body { margin: 0; min-height: 100vh; background-color: #F4EBE1; font-family: 'Inter', sans-serif; }
        
        .login-wrapper {
          position: relative;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }

        .login-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 420px;
          background: #FFFFFF;
          border-radius: 32px;
          padding: 48px 40px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05);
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

        .footer-text {
          position: absolute;
          bottom: 32px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #6B6B6B;
          z-index: 1;
        }
      `}</style>
      
      <div className="login-wrapper">
        
        <div className="login-card">
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ display: 'inline-flex', padding: '12px', borderRadius: '12px', background: '#F3F4F6', marginBottom: '16px' }}>
              <ShieldCheck size={28} color="#111111" />
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#111111', margin: '0 0 8px 0', letterSpacing: '-0.01em' }}>
              PCB AI Diagnostics
            </h1>
            <p style={{ fontSize: '15px', color: '#6B7280', margin: 0 }}>
              Sign in to access the diagnostic engine.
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

        <div className="footer-text">
          Engineered by Public Static Void Sleep
        </div>
      </div>
    </>
  );
};

export default Login;
