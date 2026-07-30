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
        <Loader2 className="animate-spin" size={48} color="#000" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="action-bar">
          <h1>Diagnosis Results</h1>
        </div>
        <div className="minimal-section" style={{ color: '#d32f2f', backgroundColor: '#fff5f5', border: '1px solid #ffcdd2', padding: '24px', borderRadius: '12px' }}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="action-bar">
        <h1>Diagnosis Results</h1>
        <div style={{ color: '#666' }}>Job ID: {jobId}</div>
      </div>

      <div className="minimal-grid" style={{ marginTop: '32px' }}>
        {recommendations.length > 0 ? (
          recommendations.map((rec, i) => (
            <div key={i} className="result-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div className="high-contrast-text">{rec.matchedErrorCode}</div>
                <div style={{ fontSize: '18px', fontWeight: '800' }}>{(rec.similarityScore * 100).toFixed(0)}%</div>
              </div>

              <div style={{ marginBottom: '32px' }}>
                <span style={{ color: '#666', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Test Point</span>
                <div style={{ fontSize: '20px', fontWeight: '600' }}>{rec.testPointName}</div>
              </div>

              <div>
                <span style={{ color: '#666', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Repair Step</span>
                <p style={{ fontSize: '18px', marginTop: '8px', lineHeight: '1.6' }}>{rec.recommendedRepair}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="minimal-section" style={{ padding: '32px', textAlign: 'center', color: '#666' }}>
            No relevant historical repair recommendations found for this error code.
          </div>
        )}
      </div>
    </div>
  );
}
