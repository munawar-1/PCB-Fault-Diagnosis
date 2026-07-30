import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

export default function DiagnosisResults() {
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!jobId) {
      setError('No Job ID provided.');
      setLoading(false);
      return;
    }

    fetch(`http://localhost:8080/api/v1/ai/jobs/${jobId}`)
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to load diagnosis results. Job may have expired or does not exist.');
        }
        return res.json();
      })
      .then(data => {
        setRecommendations(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, [jobId]);

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <Loader2 className="animate-spin" size={48} color="var(--text-primary)" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="action-bar">
          <h1>Diagnosis Results</h1>
        </div>
        <div className="minimal-section" style={{ color: '#f87171', backgroundColor: 'rgba(127, 29, 29, 0.2)', border: '1px solid #7f1d1d', padding: '24px', borderRadius: '12px' }}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="action-bar">
        <h1>Diagnosis Results</h1>
        <div style={{ color: 'var(--text-secondary)' }}>Ref: {jobId ? jobId.slice(0, 8) : ''}</div>
      </div>

      <div className="minimal-grid" style={{ marginTop: '32px' }}>
        {recommendations.length > 0 ? (
          recommendations.map((rec, i) => (
            <div key={i} className="result-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div className="high-contrast-text">{rec.matchedErrorCode}</div>
                <div style={{ fontSize: '18px', fontWeight: '800', color: rec.similarityScore > 0.8 ? '#34d399' : '#fbbf24' }}>{(rec.similarityScore * 100).toFixed(0)}%</div>
              </div>

              <div style={{ marginBottom: '32px' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Test Point</span>
                <div style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', marginTop: '4px' }}>{rec.testPointName}</div>
              </div>

              <div>
                <span style={{ color: 'var(--text-secondary)', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Repair Step</span>
                <p style={{ fontSize: '18px', marginTop: '8px', lineHeight: '1.6', color: 'var(--text-primary)' }}>{rec.recommendedRepair}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="minimal-section" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No relevant historical repair recommendations found for this error code.
          </div>
        )}
      </div>
    </div>
  );
}
