import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, CheckCircle, AlertTriangle, Download, FileText } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';
import { AuthContext } from '../context/AuthContext';

function FeedbackCard({ jobId, boardId, testPoint, errorCode, symptom }) {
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
      const res = await fetchWithAuth('http://localhost:8080/api/v1/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId,
          boardId,
          testPoint,
          errorCode,
          symptom,
          wasHelpful,
          actualRepairAction,
          username: user?.username
        })
      });
      if (!res.ok) throw new Error("Failed to submit feedback");

      setFeedbackSubmitted(true);
      if (wasHelpful) {
        setSuccessMsg("Ticket closed! Repair confirmed and marked as FIXED.");
      } else {
        setSuccessMsg("Thank you! Board marked as FIXED and your custom fix has been vectorized for future AI queries.");
      }
      try {
        const channel = new BroadcastChannel('pcb_repair_channel');
        channel.postMessage({ type: 'BOARD_REPAIRED', boardId, jobId });
        channel.close();
      } catch (e) { }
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

export default function DetailReport() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Inject light theme global overrides for this page
  useEffect(() => {
    document.body.style.backgroundColor = '#F4EBE1';
    return () => { document.body.style.backgroundColor = ''; };
  }, []);
  const jobId = searchParams.get('jobId');
  const boardId = searchParams.get('boardId');
  const pcbDesignId = searchParams.get('pcbDesignId');

  const [report, setReport] = useState(null);
  const [blueprint, setBlueprint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeFaultyId, setActiveFaultyId] = useState(null);
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    if (!jobId || !boardId) {
      setError('Job ID or Board ID missing from URL.');
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const reportRes = await fetchWithAuth(`http://localhost:8080/api/v1/ai/batch/jobs/${jobId}/pcb/${boardId}`);
        if (!reportRes.ok) throw new Error("Failed to load details. They may have expired.");
        const reportData = await reportRes.json();
        setReport(reportData);

        // Set initial faulty ID to the first error's test point
        if (reportData.errors && reportData.errors.length > 0) {
          const firstFault = reportData.errors.find(e => e.errorCode.toUpperCase() !== 'NONE' && e.errorCode.toUpperCase() !== 'N/A' && e.errorCode.toUpperCase() !== 'OK');
          if (firstFault) setActiveFaultyId(firstFault.testPoint);
        }

        if (pcbDesignId) {
          const designRes = await fetchWithAuth(`http://localhost:8080/api/v1/pcb-designs/${pcbDesignId}`);
          if (designRes.ok) {
            const designData = await designRes.json();

            const refDesRes = await fetchWithAuth(`http://localhost:8080/api/v1/reference-designators?pcbDesignId=${pcbDesignId}`);
            let testPoints = [];
            if (refDesRes.ok) {
              const refDesData = await refDesRes.json();
              testPoints = refDesData
                .filter(rd => rd.locationX !== null && rd.locationY !== null)
                .map(rd => ({
                  label: rd.refDes,
                  x_coord: rd.locationX,
                  y_coord: rd.locationY
                }));
            }

            if (designData.imagePath) {
              setBlueprint({
                board_image: `http://localhost:8080${designData.imagePath}`,
                test_points: testPoints
              });
            } else if (designData.arBlueprint) {
              setBlueprint(JSON.parse(designData.arBlueprint));
            }
          }
        }
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [jobId, boardId, pcbDesignId]);

  const handleDownloadCSV = () => {
    if (!report) return;
    const headers = ['Test_Point', 'Error_Code', 'Symptom', 'AI_Match_Score', 'AI_Recommended_Fix'];
    const rows = (report.errors || []).map(err => [
      err.testPoint || '',
      err.errorCode || '',
      `"${(err.symptom || '').replace(/"/g, '""')}"`,
      err.aiMatchScore || 0,
      `"${(err.aiRecommendedFix || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Detail_Report_${report.boardId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <Loader2 className="animate-spin" size={48} color="var(--text-primary)" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="page-container">
        <div className="action-bar">
          <h1>Detailed Report</h1>
        </div>
        <div className="minimal-section" style={{ color: '#f87171', backgroundColor: 'rgba(127, 29, 29, 0.2)', border: '1px solid #7f1d1d', padding: '24px', borderRadius: '12px' }}>
          {error || "Report not found."}
        </div>
      </div>
    );
  }

  const batchNum = searchParams.get('batchNum');

  return (
    <>
      <style>{`
        .single-layout {
          display: flex;
          flex-direction: column;
          gap: 32px;
          margin-top: 32px;
          max-width: 1100px;
          margin-left: auto;
          margin-right: auto;
        }
        
        .error-list {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        
        .result-card {
          transition: all 0.3s ease;
        }
        .result-card:hover {
          border-color: #10B981 !important;
          box-shadow: 0 8px 30px rgba(16, 185, 129, 0.15) !important;
        }

        .inline-visualizer {
          position: relative;
          background-color: #F9FAFB;
          border-radius: 16px;
          border: 1px solid #E5E7EB;
          overflow: hidden;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 24px;
          margin-top: 24px;
        }
        
        .inline-visualizer img {
          max-width: 100%;
          max-height: 400px;
          object-fit: contain;
          user-select: none;
          pointer-events: none;
          border-radius: 8px;
        }

        .ar-marker {
          position: absolute;
          width: 48px;
          height: 48px;
          background-color: transparent;
          border: 4px solid #EF4444;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ar-marker::after {
          content: '';
          position: absolute;
          width: 12px;
          height: 12px;
          background-color: #EF4444;
          border-radius: 50%;
        }
        .ar-pulse {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: rgba(239, 68, 68, 0.4);
          animation: radar-ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        @keyframes radar-ping {
          0% { transform: scale(1); opacity: 1; }
          75% { transform: scale(3.5); opacity: 0; }
          100% { transform: scale(3.5); opacity: 0; }
        }
        .ar-hud-label {
          position: absolute;
          top: -48px;
          left: 50%;
          transform: translateX(-50%);
          background-color: #EF4444;
          color: white;
          padding: 6px 16px;
          border-radius: 9999px;
          font-size: 15px;
          font-weight: 700;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
        }
        .tp-marker-standard {
          position: absolute;
          width: 12px;
          height: 12px;
          background-color: rgba(46, 204, 113, 0.4);
          border: 2px solid rgba(255,255,255,0.4);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
          z-index: 10;
        }

        @media (max-width: 1024px) {
          .inline-visualizer img { max-height: 300px; }
        }
      `}</style>

      <div className="page-container" style={{ color: '#1C1C1C' }}>
        <div style={{ marginBottom: '24px' }}>
          <Link to={`/reports/master?jobId=${jobId}${batchNum ? `&batchNum=${batchNum}` : ''}${pcbDesignId ? `&pcbDesignId=${pcbDesignId}` : ''}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#6B7280', textDecoration: 'none', fontSize: '14px', fontWeight: '600' }}>
            <ArrowLeft size={16} /> Back to Master Report
          </Link>
        </div>

        <div className="action-bar" style={{ marginBottom: '48px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ color: '#1C1C1C', marginBottom: '8px' }}>Detailed Diagnostic Report</h1>
            <div style={{ color: '#6B7280', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileText size={16} /> Board ID: {boardId}
              </span>
            </div>
            <div className="no-print" style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
              <button onClick={handleDownloadCSV} className="pill-button" style={{ backgroundColor: '#FFFFFF', color: '#1C1C1C', border: '1px solid #E5E7EB', padding: '6px 12px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Download size={14} /> Export CSV
              </button>
              <button onClick={() => window.print()} className="pill-button" style={{ backgroundColor: '#FFFFFF', color: '#1C1C1C', border: '1px solid #E5E7EB', padding: '6px 12px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileText size={14} /> Print PDF
              </button>
            </div>
          </div>
        </div>

        <div className="single-layout">
          {/* Main Column: Errors List */}
          <div className="error-list">
            {report.errors && report.errors.length > 0 ? (
              report.errors.map((err, i) => {
                const isHealthy = err.errorCode.toUpperCase() === 'NONE' || err.errorCode.toUpperCase() === 'N/A' || err.errorCode.toUpperCase() === 'OK';
                const isActive = activeFaultyId === err.testPoint;

                return (
                  <div
                    key={i}
                    className={`result-card ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveFaultyId(err.testPoint)}
                    style={{
                      border: '1px solid #E5E7EB',
                      backgroundColor: '#FFFFFF',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
                      padding: '24px',
                      borderRadius: '16px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                      <div className="high-contrast-text" style={{ color: isHealthy ? '#059669' : '#DC2626', fontSize: '28px', fontWeight: '800' }}>{err.errorCode}</div>
                      <div style={{ fontSize: '18px', fontWeight: '800', color: err.aiMatchScore > 0.8 ? '#10B981' : '#F59E0B' }}>
                        {err.aiMatchScore > 0 ? `${(err.aiMatchScore * 100).toFixed(0)}% Match` : ''}
                      </div>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <span style={{ color: '#1C1C1C', fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Test Point</span>
                      <div style={{ fontSize: '20px', fontWeight: '600', marginTop: '4px', color: '#1C1C1C' }}>{err.testPoint}</div>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <span style={{ color: '#1C1C1C', fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Symptom</span>
                      <div style={{ fontSize: '16px', marginTop: '4px', color: '#4B5563' }}>{err.symptom}</div>
                    </div>

                    {/* Inline PCB Image to show where it went wrong */}
                    {blueprint && (
                      <div className="inline-visualizer">
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                          <img
                            src={blueprint.board_image_base64 || blueprint.board_image}
                            alt="PCB Blueprint"
                            onLoad={(e) => setNaturalSize({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
                          />
                          {naturalSize.w > 0 && blueprint.test_points.map(tp => {
                            const isFaulty = (tp.label.trim().toLowerCase() === err.testPoint?.trim().toLowerCase()) ||
                              (err.aiRecommendedFix && err.aiRecommendedFix.includes(tp.label));

                            if (isFaulty) {
                              const pctX = (tp.x_coord / naturalSize.w) * 100;
                              const pctY = (tp.y_coord / naturalSize.h) * 100;
                              return (
                                <div key={tp.label} className="ar-marker" style={{ left: `${pctX}%`, top: `${pctY}%` }}>
                                  <div className="ar-pulse" />
                                  <div className="ar-hud-label">{tp.label}</div>
                                </div>
                              );
                            }
                            return null;
                          })}
                        </div>
                      </div>
                    )}

                    {err.aiRecommendedFix && (
                      <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #E5E7EB' }}>
                        <span style={{ color: '#1C1C1C', fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recommended Repair</span>
                        <div 
                          dangerouslySetInnerHTML={{ 
                            __html: err.aiRecommendedFix
                              .replace(/#+\s*(.*?)(\n|$)/g, (match, p1) => {
                                const cleanTitle = p1.replace(/⚠️|🔍|🛠️|✅|\[!\]|\[\?\]|\[\*\]|\[\+\]|\[->\]/g, '').trim();
                                return `<h3 style="margin-top: 24px; margin-bottom: 8px; font-size: 18px; font-weight: 800; color: #1E293B; border-bottom: 2px solid #F1F5F9; padding-bottom: 8px; display: inline-block;">${cleanTitle}</h3>\n`;
                              })
                              .replace(/(?:^|\n)\*\s+(.*?)(?=\n|$)/g, '<li style="margin-bottom: 6px; margin-left: 20px; list-style-type: disc;">$1</li>')
                              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                              .replace(/\*(.*?)\*/g, '<em>$1</em>')
                          }} 
                          style={{ fontSize: '15px', marginTop: '12px', lineHeight: '1.7', color: '#334155', whiteSpace: 'pre-wrap' }} 
                        />
                      </div>
                    )}

                    {!isHealthy && (
                      <FeedbackCard
                        jobId={jobId}
                        boardId={report.boardId}
                        testPoint={err.testPoint}
                        errorCode={err.errorCode}
                        symptom={err.symptom}
                      />
                    )}
                  </div>
                );
              })
            ) : (
              <p style={{ fontSize: '18px', color: 'var(--text-secondary)' }}>No records found for this board.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
