import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';
import { AuthContext } from '../context/AuthContext';

function FeedbackCard({ boardId, testPoint, errorCode, symptom }) {
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [showFixInput, setShowFixInput] = useState(false);
  const [rootCause, setRootCause] = useState('');
  const [affectedComponent, setAffectedComponent] = useState('');
  const [repairSteps, setRepairSteps] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const { user } = useContext(AuthContext);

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
      <div style={{ 
        marginTop: '32px', 
        padding: '20px', 
        backgroundColor: '#ECFDF5', 
        border: '1px solid #10B981', 
        borderRadius: '12px',
        color: '#047857', 
        fontSize: '15px', 
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <CheckCircle size={24} color="#10B981" />
        {successMsg}
      </div>
    );
  }

  return (
    <div style={{ 
      marginTop: '32px', 
      padding: '24px', 
      backgroundColor: '#F8FAFC', 
      borderRadius: '16px', 
      border: '1px solid #E2E8F0',
      boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
    }}>
      <div style={{ 
        fontSize: '16px', 
        fontWeight: '700', 
        color: '#1E293B', 
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <CheckCircle size={20} color="#3B82F6" />
        Did this recommendation solve the issue?
      </div>

      {!showFixInput ? (
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <button
            onClick={() => submitFeedback(true)}
            disabled={isSubmitting}
            className="pill-button"
            style={{ 
              padding: '12px 24px', 
              fontSize: '14px', 
              fontWeight: '600',
              backgroundColor: '#10B981', 
              color: '#FFFFFF', 
              border: 'none',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            Yes, Mark as Repaired
          </button>
          <button
            onClick={() => setShowFixInput(true)}
            disabled={isSubmitting}
            className="pill-button"
            style={{ 
              padding: '12px 24px', 
              fontSize: '14px', 
              fontWeight: '600',
              backgroundColor: '#FFFFFF', 
              color: '#475569', 
              border: '1px solid #CBD5E1',
              boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
              transition: 'all 0.2s ease'
            }}
          >
            No, I used a different fix
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#FFFFFF', padding: '24px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
          
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '700', color: '#1E293B', marginBottom: '8px' }}>
              Root Cause Analysis <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <textarea
              className="pill-input"
              style={{ width: '100%', borderRadius: '8px', padding: '12px', minHeight: '60px', resize: 'vertical', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC', fontSize: '14px' }}
              placeholder="Why did this fail? (e.g., Overvoltage, thermal stress...)"
              value={rootCause}
              onChange={e => setRootCause(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '700', color: '#1E293B', marginBottom: '8px' }}>
              Affected Component(s) <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <input
              type="text"
              className="pill-input"
              style={{ width: '100%', borderRadius: '8px', padding: '12px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC', fontSize: '14px' }}
              placeholder="e.g., U2, R4, C12"
              value={affectedComponent}
              onChange={e => setAffectedComponent(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '700', color: '#1E293B', marginBottom: '8px' }}>
              Repair Steps Taken <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <textarea
              className="pill-input"
              style={{ width: '100%', borderRadius: '8px', padding: '12px', minHeight: '80px', resize: 'vertical', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC', fontSize: '14px' }}
              placeholder="Exact steps performed to resolve the issue..."
              value={repairSteps}
              onChange={e => setRepairSteps(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
            <button
              onClick={() => {
                const combinedFix = `Root Cause: ${rootCause.trim()}\\nComponent: ${affectedComponent.trim()}\\nSteps: ${repairSteps.trim()}`;
                submitFeedback(false, combinedFix);
              }}
              disabled={isSubmitting || !rootCause.trim() || !affectedComponent.trim() || !repairSteps.trim()}
              className="pill-button"
              style={{ 
                padding: '12px 24px', 
                fontSize: '14px',
                fontWeight: '600',
                backgroundColor: '#3B82F6',
                color: '#FFFFFF',
                border: 'none',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)'
              }}
            >
              {isSubmitting ? "Ingesting Vector..." : "Submit New Fix"}
            </button>
            <button
              onClick={() => setShowFixInput(false)}
              disabled={isSubmitting}
              className="pill-button"
              style={{ 
                padding: '12px 20px', 
                fontSize: '14px', 
                fontWeight: '600',
                backgroundColor: '#FFFFFF', 
                color: '#64748B', 
                border: '1px solid #CBD5E1' 
              }}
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
  
  // Inject light theme global overrides for this page
  useEffect(() => {
    document.body.style.backgroundColor = '#F4EBE1';
    return () => { document.body.style.backgroundColor = ''; };
  }, []);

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
      <div className="page-container" style={{ color: '#1C1C1C' }}>
        <div className="action-bar">
          <h1 style={{ color: '#1C1C1C' }}>Diagnosis Results</h1>
        </div>
        <div className="minimal-section" style={{ color: '#DC2626', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', padding: '24px', borderRadius: '12px' }}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ color: '#1C1C1C' }}>
      <div className="action-bar">
        <h1 style={{ color: '#1C1C1C' }}>Diagnosis Results</h1>
        <div style={{ color: '#6B7280' }}>Ref: {jobId ? jobId.slice(0, 8) : ''}</div>
      </div>

      <style>{`
        .result-card {
          transition: all 0.3s ease;
        }
        .result-card:hover {
          border-color: #10B981 !important;
          box-shadow: 0 8px 30px rgba(16, 185, 129, 0.15) !important;
        }
      `}</style>
      <div className="minimal-grid" style={{ marginTop: '32px', maxWidth: '1100px', margin: '32px auto 0 auto' }}>
        {recommendations.length > 0 ? (
          recommendations.map((rec, i) => (
            <div key={i} className="result-card" style={{ backgroundColor: '#FFFFFF', boxShadow: '0 4px 20px rgba(0,0,0,0.02)', border: '1px solid #E5E7EB', borderRadius: '24px', padding: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div className="high-contrast-text" style={{ color: '#1C1C1C', fontSize: '32px', fontWeight: '800' }}>{rec.matchedErrorCode}</div>
                <div style={{ fontSize: '18px', fontWeight: '800', color: rec.similarityScore > 0.8 ? '#10B981' : '#F59E0B' }}>{(rec.similarityScore * 100).toFixed(0)}%</div>
              </div>

              <div style={{ marginBottom: '32px' }}>
                <span style={{ color: '#1C1C1C', fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Test Point</span>
                <div style={{ fontSize: '20px', fontWeight: '600', color: '#1C1C1C', marginTop: '4px' }}>{rec.testPointName}</div>
              </div>

              <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '24px' }}>
                <span style={{ color: '#1C1C1C', fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Repair Step</span>
                
                <div 
                  dangerouslySetInnerHTML={{ 
                    __html: rec.recommendedRepair
                      ? rec.recommendedRepair
                          .replace(/#+\s*(.*?)(\n|$)/g, (match, p1) => {
                            const cleanTitle = p1.replace(/⚠️|🔍|🛠️|✅|\[!\]|\[\?\]|\[\*\]|\[\+\]|\[->\]/g, '').trim();
                            return `<h3 style="margin-top: 24px; margin-bottom: 8px; font-size: 18px; font-weight: 800; color: #1E293B; border-bottom: 2px solid #F1F5F9; padding-bottom: 8px; display: inline-block;">${cleanTitle}</h3>\n`;
                          })
                          .replace(/(?:^|\n)\*\s+(.*?)(?=\n|$)/g, '<li style="margin-bottom: 6px; margin-left: 20px; list-style-type: disc;">$1</li>')
                          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                          .replace(/\*(.*?)\*/g, '<em>$1</em>')
                      : ''
                  }} 
                  style={{ fontSize: '15px', marginTop: '12px', lineHeight: '1.7', color: '#334155', whiteSpace: 'pre-wrap' }} 
                />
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
