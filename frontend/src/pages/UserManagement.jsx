import React, { useState } from 'react';
import { UserPlus, Shield, Loader2, CheckCircle } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';

const UserManagement = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleAddTechnician = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (!username.trim() || !password.trim()) {
      setError("Username and password are required.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetchWithAuth('http://localhost:8080/api/v1/admin/technicians', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Failed to create technician");
      }

      setSuccess(true);
      setUsername('');
      setPassword('');
      
      // Hide success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        body { 
          background-color: #F4EBE1 !important; 
          margin: 0; 
        }
        .usermgmt-container {
          font-family: 'Inter', sans-serif;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 80px 24px;
        }
        .usermgmt-hero {
          text-align: center;
          margin-bottom: 40px;
        }
        .usermgmt-hero h1 {
          font-family: 'Poppins', sans-serif;
          font-size: 48px;
          font-weight: 800;
          color: #1C1C1C;
          line-height: 1.1;
          margin: 0 0 16px 0;
          letter-spacing: -0.02em;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
        }
        .usermgmt-hero p {
          font-size: 18px;
          color: #6B6B6B;
          margin: 0 auto;
          max-width: 600px;
          line-height: 1.5;
        }
        .bento-form-card {
          background-color: #FFFFFF;
          border-radius: 24px;
          padding: 48px;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.04);
          width: 100%;
          max-width: 500px;
        }
        .input-group {
          margin-bottom: 24px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .input-group label {
          font-weight: 600;
          color: #1C1C1C;
          font-size: 14px;
        }
        .organic-input {
          padding: 16px 20px;
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          font-size: 16px;
          outline: none;
          transition: all 0.2s;
          background-color: #FAFAFA;
          color: #1C1C1C;
        }
        .organic-input:focus {
          border-color: #1C1C1C;
          background-color: #FFFFFF;
        }
        .submit-btn {
          width: 100%;
          padding: 16px 24px;
          background-color: #1C1C1C;
          color: #FFFFFF;
          border: none;
          border-radius: 9999px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 12px;
        }
        .submit-btn:hover {
          background-color: #333333;
          transform: translateY(-1px);
        }
        .submit-btn:disabled {
          background-color: #9CA3AF;
          cursor: not-allowed;
          transform: none;
        }
      `}</style>

      <div className="usermgmt-container">
        <section className="usermgmt-hero">
          <h1>
            <Shield size={42} color="#2ECC71" /> User Management
          </h1>
          <p>Securely add new technicians to the platform to expand your repair team.</p>
        </section>

        <div className="bento-form-card">
          {error && (
            <div style={{ padding: '16px', backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '12px', marginBottom: '24px', fontWeight: '500', fontSize: '14px', textAlign: 'center' }}>
              {error}
            </div>
          )}
          
          {success && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px', backgroundColor: '#ECFDF5', color: '#059669', borderRadius: '12px', marginBottom: '24px', fontWeight: '600', fontSize: '15px' }}>
              <CheckCircle size={20} /> Technician registered successfully!
            </div>
          )}

          <form onSubmit={handleAddTechnician}>
            <div className="input-group">
              <label htmlFor="username">Technician Username</label>
              <input
                id="username"
                type="text"
                className="organic-input"
                placeholder="e.g. tech_john"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
              />
            </div>
            
            <div className="input-group">
              <label htmlFor="password">Temporary Password</label>
              <input
                id="password"
                type="password"
                className="organic-input"
                placeholder="Enter a secure password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> Registering...</>
              ) : (
                <><UserPlus size={18} /> Add Technician</>
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default UserManagement;
