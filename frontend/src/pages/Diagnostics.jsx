import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Upload, FileText, X, File, FileUp, Trash2 } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { fetchWithAuth } from '../utils/api';

export default function Diagnostics({ designs, selectedDesignId, setSelectedDesignId, refreshDesigns }) {
  const navigate = useNavigate();
  const [errorCodeQuery, setErrorCodeQuery] = useState('');

  // Batch processing state
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [selectedBatchFile, setSelectedBatchFile] = useState(null);
  const [batchJobId, setBatchJobId] = useState(null);
  const [pastJobs, setPastJobs] = useState([]);

  const fetchPastJobs = useCallback(() => {
    fetchWithAuth('http://localhost:8080/api/v1/ai/batch/jobs')
      .then(res => res.json())
      .then(data => setPastJobs(data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    fetchPastJobs();
  }, [fetchPastJobs]);

  useEffect(() => {
    setSelectedBatchFile(null);
    setBatchJobId(null);
  }, [selectedDesignId]);

  const handleSingleSearch = (e) => {
    e.preventDefault();
    if (!selectedDesignId || !errorCodeQuery) {
      alert("Please select a PCB Blueprint and enter an error code.");
      return;
    }

    fetchWithAuth(`http://localhost:8080/api/v1/ai/jobs/recommendations?pcbDesignId=${selectedDesignId}&errorCode=${errorCodeQuery}`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(data => {
        if (data.jobId) {
          navigate(`/diagnosis/results?jobId=${data.jobId}`);
        } else {
          alert("Failed to create diagnostic job");
        }
      })
      .catch(err => {
        console.error(err);
        alert("Failed to run diagnosis");
      });
  };

    const [activeTab, setActiveTab] = useState('quick'); // 'quick' or 'batch'

    const onDrop = useCallback(acceptedFiles => {
      if (acceptedFiles.length > 0) {
        setSelectedBatchFile(acceptedFiles[0]);
      }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      onDrop,
      accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.csv'] },
      multiple: false,
      disabled: !selectedDesignId || isBatchProcessing
    });

    const handleProcessBatch = () => {
      if (!selectedBatchFile || !selectedDesignId) return;

      setIsBatchProcessing(true);
      const formData = new FormData();
      formData.append('file', selectedBatchFile);
      formData.append('pcbDesignId', selectedDesignId);

      fetchWithAuth('http://localhost:8080/api/v1/ai/batch-recommendations', {
        method: 'POST',
        body: formData,
      })
        .then(res => {
          if (!res.ok) throw new Error("Batch processing failed");
          return res.json();
        })
        .then(data => {
          if (data.jobId) {
            setBatchJobId(data.jobId);
            fetchPastJobs();
          } else {
            alert("Failed to create batch job.");
          }
          setSelectedBatchFile(null); // Clear selected file after success
        })
        .catch(err => {
          console.error(err);
          alert("Failed to process batch CSV.");
        })
        .finally(() => {
          setIsBatchProcessing(false);
        });
    };

    return (
      <div className="page-container">
        <div className="action-bar">
          <h1>Diagnostics Hub</h1>
          <select
            className="pill-select"
            value={selectedDesignId}
            onChange={e => setSelectedDesignId(e.target.value)}
          >
            <option value="">Select PCB Blueprint</option>
            {designs.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        {/* Segmented Tab Control */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px' }}>
          <div style={{ 
            display: 'inline-flex', 
            border: '1px solid var(--border-color)', 
            borderRadius: '9999px',
            padding: '4px',
            position: 'relative',
            backgroundColor: 'var(--bg-card)'
          }}>
            <div style={{
              position: 'absolute',
              top: '4px',
              bottom: '4px',
              left: activeTab === 'quick' ? '4px' : 'calc(50% + 2px)',
              width: 'calc(50% - 6px)',
              backgroundColor: '#111111',
              borderRadius: '9999px',
              transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              zIndex: 0
            }} />
            <button
              onClick={() => setActiveTab('quick')}
              style={{
                padding: '12px 24px',
                borderRadius: '9999px',
                border: 'none',
                background: 'transparent',
                color: activeTab === 'quick' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: '600',
                fontSize: '15px',
                cursor: 'pointer',
                transition: 'color 0.3s ease',
                position: 'relative',
                zIndex: 1,
                width: '180px'
              }}
            >
              Quick Diagnosis
            </button>
            <button
              onClick={() => setActiveTab('batch')}
              style={{
                padding: '12px 24px',
                borderRadius: '9999px',
                border: 'none',
                background: 'transparent',
                color: activeTab === 'batch' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: '600',
                fontSize: '15px',
                cursor: 'pointer',
                transition: 'color 0.3s ease',
                position: 'relative',
                zIndex: 1,
                width: '180px'
              }}
            >
              Batch Diagnosis
            </button>
          </div>
        </div>

        {activeTab === 'quick' && (
          <div className="minimal-section">
            <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>Quick Diagnosis</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Instantly diagnose a single PCB issue by entering its error code or symptom.</p>
            <form onSubmit={handleSingleSearch} className="flex-row">
              <input
                type="text"
                className="pill-input"
                style={{ flex: 1, fontSize: '24px', padding: '24px 32px' }}
                value={errorCodeQuery}
                onChange={e => setErrorCodeQuery(e.target.value)}
                placeholder="Search Error Code or Symptom..."
              />
              <button type="submit" className="pill-button btn-primary" style={{ padding: '24px 48px', fontSize: '24px' }}>
                Analyze <ArrowRight />
              </button>
            </form>
          </div>
        )}

        {activeTab === 'batch' && (
          <div className="minimal-section">
            <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>Batch Diagnosis (CSV)</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Upload a CSV file containing logs of faulty PCBs to generate repair suggestions for all of them at once.</p>

            {!selectedDesignId ? (
              <div style={{ padding: '48px', border: '2px dashed var(--border-color)', borderRadius: '16px', textAlign: 'center', backgroundColor: 'var(--bg-card)', color: 'var(--text-secondary)' }}>
                Please select a PCB Blueprint first to enable batch uploading.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div
                  {...getRootProps()}
                  style={{
                    border: `2px dashed ${isDragActive ? 'var(--text-primary)' : 'var(--border-color)'}`,
                    borderRadius: '16px',
                    padding: '48px',
                    textAlign: 'center',
                    backgroundColor: isDragActive ? 'var(--bg-card-hover)' : 'var(--bg-card)',
                    cursor: isBatchProcessing ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    opacity: isBatchProcessing ? 0.6 : 1
                  }}
                >
                  <input {...getInputProps()} />
                  <FileUp size={48} color={isDragActive ? 'var(--text-primary)' : 'var(--text-secondary)'} style={{ marginBottom: '16px', margin: '0 auto' }} />
                  {isDragActive ? (
                    <p style={{ fontSize: '18px', fontWeight: '500', margin: 0, color: 'var(--text-primary)' }}>Drop the CSV file here...</p>
                  ) : (
                    <div>
                      <p style={{ fontSize: '18px', fontWeight: '500', margin: '0 0 8px 0', color: 'var(--text-primary)' }}>Drag & drop your CSV file here</p>
                      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>or click to browse from your computer</p>
                    </div>
                  )}
                </div>

                {selectedBatchFile && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', backgroundColor: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <File size={24} color="var(--text-secondary)" />
                      <div>
                        <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{selectedBatchFile.name}</div>
                        <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{(selectedBatchFile.size / 1024).toFixed(1)} KB</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button
                        onClick={() => setSelectedBatchFile(null)}
                        className="pill-button btn-secondary"
                        disabled={isBatchProcessing}
                        style={{ padding: '12px 24px' }}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleProcessBatch}
                        className="pill-button btn-primary"
                        disabled={isBatchProcessing}
                        style={{ padding: '12px 32px' }}
                      >
                        {isBatchProcessing ? "Processing..." : "Hit Batch Processing"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {batchJobId && (
              <div style={{ marginTop: '24px', padding: '24px', backgroundColor: '#064e3b', borderRadius: '12px', border: '1px solid #059669', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: '0 0 8px 0', color: '#6ee7b7' }}>Batch Processing Complete!</h3>
                  <p style={{ margin: 0, color: '#a7f3d0' }}>Your batch diagnosis report is ready to view.</p>
                </div>
                <button 
                  className="pill-button btn-primary"
                  onClick={() => navigate(`/reports/master?jobId=${batchJobId}`)}
                  style={{ backgroundColor: '#10b981', color: '#064e3b', border: 'none', padding: '12px 24px', fontWeight: 'bold' }}
                >
                  View Master Report <ArrowRight size={18} style={{ marginLeft: '8px' }} />
                </button>
              </div>
            )}

            <div style={{ marginTop: '48px', paddingTop: '32px', borderTop: '1px solid var(--border-color)' }}>
              <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>Previously Uploaded Reports</h2>
              {pastJobs.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>No past diagnostic reports found.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {pastJobs.map((job, index) => {
                    const batchNum = pastJobs.length - index;
                    return (
                      <div 
                        key={job.jobId} 
                        style={{
                          display: 'flex',
                          justify: 'space-between',
                          alignItems: 'center',
                          padding: '20px 24px',
                          backgroundColor: 'var(--bg-card)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '12px'
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <FileText size={20} color="var(--text-secondary)" />
                            <span style={{ fontWeight: '700', fontSize: '18px', color: 'var(--text-primary)' }}>Batch #{batchNum}</span>
                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)', backgroundColor: 'var(--border-color)', padding: '2px 8px', borderRadius: '4px' }}>
                              {new Date(job.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '14px' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Total Boards: <strong style={{ color: 'var(--text-primary)' }}>{job.totalBoards}</strong></span>
                            <span style={{ color: '#34d399' }}>Healthy: <strong>{job.healthyBoards}</strong></span>
                            <span style={{ color: '#f87171' }}>Faulty: <strong>{job.faultyBoards}</strong></span>
                          </div>
                        </div>

                        <button
                          className="pill-button btn-secondary"
                          onClick={() => navigate(`/reports/master?jobId=${job.jobId}&batchNum=${batchNum}`)}
                          style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                          View Report <ArrowRight size={16} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
