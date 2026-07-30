import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

export default function DetailReport() {
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');
  const boardId = searchParams.get('boardId');
  
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!jobId || !boardId) {
      setError('Job ID or Board ID missing from URL.');
      setLoading(false);
      return;
    }

    fetch(`http://localhost:8080/api/v1/ai/batch/jobs/${jobId}/pcb/${boardId}`)
      .then(res => {
        if (!res.ok) throw new Error("Failed to load details. They may have expired.");
        return res.json();
      })
      .then(data => {
        setReport(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, [jobId, boardId]);

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <Loader2 className="animate-spin" size={48} color="#000" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="page-container">
        <div className="action-bar">
          <h1>Detailed Report</h1>
        </div>
        <div className="minimal-section" style={{ color: '#d32f2f', backgroundColor: '#fff5f5', border: '1px solid #ffcdd2', padding: '24px', borderRadius: '12px' }}>
          {error || "Report not found."}
        </div>
      </div>
    );
  }

  const batchNum = searchParams.get('batchNum');

  return (
    <div className="page-container">
      <div className="action-bar">
        <div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Detail Report {batchNum ? `(Batch #${batchNum})` : ''}
          </div>
          <h1 style={{ margin: 0 }}>Board {report.boardId}</h1>
        </div>
      </div>

      <div className="minimal-section" style={{ marginTop: '32px' }}>
        {report.errors && report.errors.length > 0 ? (
          <div className="minimal-grid">
            {report.errors.map((err, i) => {
              const isHealthy = err.errorCode.toUpperCase() === 'NONE' || err.errorCode.toUpperCase() === 'N/A' || err.errorCode.toUpperCase() === 'OK';
              
              return (
                <div key={i} className="result-card" style={{ backgroundColor: 'var(--bg-card)', border: `1px solid ${isHealthy ? '#059669' : '#b91c1c'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <div className="high-contrast-text" style={{ color: isHealthy ? '#34d399' : '#f87171' }}>{err.errorCode}</div>
                    <div style={{ fontSize: '18px', fontWeight: '800', color: err.aiMatchScore > 0.8 ? '#34d399' : '#fbbf24' }}>
                      {err.aiMatchScore > 0 ? `${(err.aiMatchScore * 100).toFixed(0)}% Match` : ''}
                    </div>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Test Point</span>
                    <div style={{ fontSize: '20px', fontWeight: '600', marginTop: '4px', color: 'var(--text-primary)' }}>{err.testPoint}</div>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Symptom</span>
                    <div style={{ fontSize: '16px', marginTop: '4px', color: 'var(--text-secondary)' }}>{err.symptom}</div>
                  </div>

                  <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border-color)' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Recommended Repair</span>
                    <p style={{ fontSize: '18px', marginTop: '12px', lineHeight: '1.6', color: isHealthy ? '#34d399' : 'var(--text-primary)' }}>{err.aiRecommendedFix}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontSize: '18px', color: 'var(--text-secondary)' }}>No records found for this board.</p>
        )}
      </div>
    </div>
  );
}
