import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';

function FeedbackCard({ boardId, testPoint, errorCode, symptom }) {
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [showFixInput, setShowFixInput] = useState(false);
  const [customFix, setCustomFix] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const submitFeedback = async (wasHelpful, actualRepairAction = null) => {
    setIsSubmitting(true);
    try {
      const response = await fetchWithAuth('http://localhost:8080/api/v1/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          boardId: boardId || 'SINGLE_DIAGNOSIS',
          testPoint,
          errorCode,
          symptom,
          wasHelpful,
          actualRepairAction
        })
      });
      
      if (!response.ok) throw new Error("Failed to submit feedback");
      
      setFeedbackSubmitted(true);
      if (wasHelpful) {
        setSuccessMsg("Ticket closed! Repair confirmed and logged successfully.");
      } else {
        setSuccessMsg("Thank you! Your new fix has been vectorized & saved to the Vector DB for future AI queries.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to submit feedback: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (feedbackSubmitted) {
    return (
      <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-color)', color: '#34d399', fontSize: '15px', fontWeight: '600' }}>
        ✓ {successMsg}
      </div>
    );
  }

  return (
    <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px dashed var(--border-color)' }}>
      <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '12px' }}>
        Did this recommendation solve the issue?
      </div>

      {!showFixInput ? (
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => submitFeedback(true)}
            disabled={isSubmitting}
            className="pill-button btn-primary"
            style={{ padding: '10px 20px', fontSize: '14px', backgroundColor: '#10b981', color: '#fff', border: 'none' }}
          >
            Yes, Mark as Repaired
          </button>
          <button
            onClick={() => setShowFixInput(true)}
            disabled={isSubmitting}
            className="pill-button btn-secondary"
            style={{ padding: '10px 20px', fontSize: '14px' }}
          >
            No, I used a different fix
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <textarea
            className="pill-input"
            style={{ borderRadius: '12px', padding: '16px', minHeight: '80px', resize: 'vertical' }}
            placeholder="What steps did you take to fix this issue?"
            value={customFix}
            onChange={e => setCustomFix(e.target.value)}
          />
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => submitFeedback(false, customFix)}
              disabled={isSubmitting || !customFix.trim()}
              className="pill-button btn-primary"
              style={{ padding: '10px 24px', fontSize: '14px' }}
            >
              {isSubmitting ? "Ingesting Vector..." : "Submit New Fix"}
            </button>
            <button
              onClick={() => setShowFixInput(false)}
              disabled={isSubmitting}
              className="pill-button btn-secondary"
              style={{ padding: '10px 16px', fontSize: '14px' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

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

    fetchWithAuth(`http://localhost:8080/api/v1/ai/jobs/${jobId}`)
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

              <FeedbackCard 
                boardId="SINGLE_SEARCH"
                testPoint={rec.testPointName}
                errorCode={rec.matchedErrorCode}
                symptom=""
              />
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
