import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2, ArrowRight } from 'lucide-react';

export default function MasterReport() {
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!jobId) {
      setError('No Job ID provided.');
      setLoading(false);
      return;
    }

    fetch(`http://localhost:8080/api/v1/ai/batch/jobs/${jobId}`)
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to load master report. Job may have expired.');
        }
        return res.json();
      })
      .then(data => {
        setBoards(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, [jobId]);

  const batchNum = searchParams.get('batchNum');

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <Loader2 className="animate-spin" size={48} color="#000" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="action-bar">
          <h1>Master Diagnostic Report</h1>
        </div>
        <div className="minimal-section" style={{ color: '#d32f2f', backgroundColor: '#fff5f5', border: '1px solid #ffcdd2', padding: '24px', borderRadius: '12px' }}>
          {error}
        </div>
      </div>
    );
  }

  const faultyBoards = boards.filter(b => b.isFaulty).length;
  const healthyBoards = boards.length - faultyBoards;

  return (
    <div className="page-container">
      <div className="action-bar">
        <div>
          <h1 style={{ margin: 0 }}>Master Diagnostic Report {batchNum ? `#${batchNum}` : ''}</h1>
          <div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Ref: {jobId ? jobId.slice(0, 8) : ''}</div>
        </div>
        
        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#34d399' }}>{healthyBoards}</div>
            <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Healthy</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#f87171' }}>{faultyBoards}</div>
            <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Faulty</div>
          </div>
        </div>
      </div>

      <div className="minimal-section" style={{ marginTop: '32px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
          {boards.map((board, i) => (
            <a 
              key={i}
              href={`/reports/detail?jobId=${jobId}&boardId=${board.boardId}${batchNum ? `&batchNum=${batchNum}` : ''}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'block',
                textDecoration: 'none',
                color: 'inherit',
                padding: '24px',
                borderRadius: '12px',
                border: `1px solid ${board.isFaulty ? '#7f1d1d' : '#064e3b'}`,
                backgroundColor: board.isFaulty ? 'rgba(127, 29, 29, 0.2)' : 'rgba(6, 78, 59, 0.2)',
                transition: 'transform 0.2s ease, border-color 0.2s ease',
                cursor: 'pointer'
              }}
              onMouseOver={e => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = board.isFaulty ? '#ef4444' : '#10b981';
              }}
              onMouseOut={e => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.borderColor = board.isFaulty ? '#7f1d1d' : '#064e3b';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Board ID</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>{board.boardId}</div>
                </div>
                {board.isFaulty ? (
                  <div style={{ padding: '4px 8px', backgroundColor: '#dc2626', color: 'white', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>FAULT</div>
                ) : (
                  <div style={{ padding: '4px 8px', backgroundColor: '#10b981', color: 'white', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>OK</div>
                )}
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px', color: board.isFaulty ? '#f87171' : '#34d399' }}>
                <span style={{ display: 'flex', alignItems: 'center', fontSize: '14px', fontWeight: '600' }}>
                  View Details <ArrowRight size={16} style={{ marginLeft: '4px' }} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
