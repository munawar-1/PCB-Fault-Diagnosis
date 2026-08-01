import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Activity } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await fetchWithAuth('http://localhost:8080/api/v1/admin/technician-leaderboard');
        if (!res.ok) throw new Error('Failed to fetch leaderboard data');
        const data = await res.json();
        setLeaderboard(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  return (
    <>
      <style>{`
        body { 
          background-color: #F4EBE1 !important; 
          margin: 0; 
        }
        .leaderboard-container {
          font-family: 'Inter', sans-serif;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          padding-bottom: 80px;
        }
        .leaderboard-hero {
          background-color: #F4EBE1;
          padding: 60px 24px 80px 24px;
          text-align: center;
        }
        .leaderboard-hero h1 {
          font-family: 'Poppins', sans-serif;
          font-size: 56px;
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
        .leaderboard-hero p {
          font-size: 20px;
          color: #6B6B6B;
          margin: 0 auto;
          max-width: 600px;
          line-height: 1.5;
        }
        .leaderboard-main {
          margin: -40px auto 0 auto;
          padding: 0 24px;
          width: 100%;
          max-width: 1000px;
          position: relative;
          z-index: 2;
        }
        .bento-card {
          background-color: #FFFFFF;
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.04);
        }
        .leaderboard-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
        .leaderboard-table th {
          padding: 20px 24px;
          font-weight: 700;
          color: #6B6B6B;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 2px solid #F4EBE1;
        }
        .leaderboard-table td {
          padding: 24px;
          font-weight: 600;
          color: #1C1C1C;
          font-size: 16px;
          border-bottom: 1px solid #F4EBE1;
          transition: background-color 0.2s;
        }
        .leaderboard-table tr:hover td {
          background-color: #FAFAFA;
        }
        .rank-circle {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          font-weight: 700;
          font-size: 16px;
        }
        .rank-gold { background-color: #FEF3C7; color: #F59E0B; }
        .rank-silver { background-color: #F3F4F6; color: #9CA3AF; }
        .rank-bronze { background-color: #FFEDD5; color: #B45309; }
        .rank-normal { background-color: #F4EBE1; color: #6B6B6B; }
        
        .stat-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          background-color: #E8F5E9;
          color: #2E7D32;
          border-radius: 9999px;
          font-size: 14px;
          font-weight: 700;
        }
      `}</style>

      <div className="leaderboard-container">
        <section className="leaderboard-hero">
          <h1>
            <Trophy size={48} color="#F59E0B" /> Technician Leaderboard
          </h1>
          <p>Top contributors driving AI precision and resolving board faults.</p>
        </section>

        <main className="leaderboard-main">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#6B6B6B', fontSize: '18px', fontWeight: '600' }}>
              Loading leaderboard...
            </div>
          ) : error ? (
            <div style={{ backgroundColor: '#FEE2E2', color: '#DC2626', padding: '24px', borderRadius: '16px', fontWeight: '600', textAlign: 'center' }}>
              {error}
            </div>
          ) : (
            <div className="bento-card">
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Technician</th>
                    <th>AI Contributions</th>
                    <th>Boards Fixed</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', color: '#6B6B6B', padding: '60px' }}>
                        No technician data available yet.
                      </td>
                    </tr>
                  ) : (
                    leaderboard.map((tech, index) => {
                      let rankClass = "rank-normal";
                      let rankIcon = <span style={{ color: 'inherit' }}>#{index + 1}</span>;
                      
                      if (index === 0) { rankClass = "rank-gold"; rankIcon = <Medal size={20} color="currentColor" />; }
                      else if (index === 1) { rankClass = "rank-silver"; rankIcon = <Medal size={20} color="currentColor" />; }
                      else if (index === 2) { rankClass = "rank-bronze"; rankIcon = <Medal size={20} color="currentColor" />; }

                      return (
                        <tr key={tech.username}>
                          <td>
                            <div className={`rank-circle ${rankClass}`}>
                              {rankIcon}
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '18px' }}>
                              {index === 0 && <Award size={20} color="#2ECC71" />}
                              {tech.username}
                            </div>
                          </td>
                          <td>
                            <div className="stat-pill">
                              <Activity size={16} /> {tech.aiContributions}
                            </div>
                          </td>
                          <td style={{ fontSize: '18px', color: '#6B6B6B' }}>
                            {tech.boardsFixed}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </>
  );
};

export default Leaderboard;
