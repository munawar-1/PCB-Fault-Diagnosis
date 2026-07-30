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
          <div style={{ color: '#666', marginTop: '4px' }}>Ref: {jobId ? jobId.slice(0, 8) : ''}</div>
        </div>
        
        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#16a34a' }}>{healthyBoards}</div>
            <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#666' }}>Healthy</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#dc2626' }}>{faultyBoards}</div>
            <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#666' }}>Faulty</div>
          </div>
        </div>
      </div>

      <div className="minimal-section" style={{ marginTop: '32px', backgroundColor: '#fafafa', border: '1px solid #eaeaea' }}>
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
                border: `2px solid ${board.isFaulty ? '#fca5a5' : '#bbf7d0'}`,
                backgroundColor: board.isFaulty ? '#fef2f2' : '#f0fdf4',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                cursor: 'pointer'
              }}
              onMouseOver={e => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.05)';
              }}
              onMouseOut={e => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Board ID</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#111', marginTop: '4px' }}>{board.boardId}</div>
                </div>
                {board.isFaulty ? (
                  <div style={{ padding: '4px 8px', backgroundColor: '#dc2626', color: 'white', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>FAULT</div>
                ) : (
                  <div style={{ padding: '4px 8px', backgroundColor: '#16a34a', color: 'white', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>OK</div>
                )}
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px', color: board.isFaulty ? '#dc2626' : '#16a34a' }}>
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
