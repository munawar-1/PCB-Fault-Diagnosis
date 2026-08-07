import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, CloudUpload, FileText, CheckCircle2, ChevronDown } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { fetchWithAuth } from '../utils/api';

export default function Diagnostics({ designs, selectedDesignId, setSelectedDesignId, refreshDesigns }) {
  const navigate = useNavigate();
  const [errorCodeQuery, setErrorCodeQuery] = useState('');

  // Batch processing state
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [batchJobId, setBatchJobId] = useState(null);
  const [pastJobs, setPastJobs] = useState([]);
  
  // Custom Dropdown State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchPastJobs = useCallback(() => {
    if (!selectedDesignId) {
      setPastJobs([]);
      return;
    }
    fetchWithAuth(`http://localhost:8080/api/v1/ai/batch/jobs?pcbDesignId=${selectedDesignId}`)
      .then(res => res.json())
      .then(data => setPastJobs(data))
      .catch(err => console.error(err));
  }, [selectedDesignId]);

  useEffect(() => {
    fetchPastJobs();
  }, [fetchPastJobs]);

  useEffect(() => {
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

  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles.length === 0 || !selectedDesignId) return;

    const file = acceptedFiles[0];
    setIsBatchProcessing(true);
    const formData = new FormData();
    formData.append('file', file);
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
      })
      .catch(err => {
        console.error(err);
        alert("Failed to process batch CSV.");
      })
      .finally(() => {
        setIsBatchProcessing(false);
      });
  }, [selectedDesignId, fetchPastJobs]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.csv'] },
    multiple: false,
    disabled: !selectedDesignId || isBatchProcessing
  });

  return (
    <>
      <style>{`
        body { 
          background-color: #F4EBE1 !important; 
          margin: 0; 
        }
        /* Hide old navbar border for a seamless hero section */
        .navbar {
          background-color: transparent !important;
          border-bottom: none !important;
        }
        .bento-dashboard {
          font-family: 'Inter', sans-serif;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        .bento-hero {
          background-color: #F4EBE1;
          padding: 60px 24px 160px 24px;
          text-align: center;
        }
        .bento-hero h1 {
          font-family: 'Poppins', sans-serif;
          font-size: 72px;
          font-weight: 800;
          color: #1C1C1C;
          line-height: 1.1;
          margin: 0 0 32px 0;
          letter-spacing: -0.03em;
        }
        .bento-content {
          background-color: #FFFFFF;
          flex: 1;
          border-top-left-radius: 64px;
          border-top-right-radius: 64px;
          padding: 0 40px 80px 40px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .bento-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
          gap: 32px;
          width: 100%;
          max-width: 1200px;
          margin-top: -80px; /* Pull cards up into the beige area */
        }
        .bento-card {
          background: #FFFFFF;
          border-radius: 32px;
          padding: 40px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.06);
          display: flex;
          flex-direction: column;
        }
        .bento-btn-primary {
          background-color: #2ECC71;
          color: #FFFFFF;
          border: none;
          border-radius: 9999px;
          padding: 16px 36px;
          font-size: 18px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s, background-color 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }
        .bento-btn-primary:hover:not(:disabled) {
          transform: scale(0.98);
          background-color: #27AE60;
        }
        .bento-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .bento-btn-outline {
          background-color: transparent;
          color: #1C1C1C;
          border: 1.5px solid #E5E7EB;
          border-radius: 9999px;
          padding: 12px 24px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .bento-btn-outline:hover {
          border-color: #1C1C1C;
        }
        .bento-input {
          width: 100%;
          padding: 16px 24px;
          border-radius: 9999px;
          border: 1px solid #E5E7EB;
          font-size: 16px;
          outline: none;
          color: #1C1C1C;
          transition: border-color 0.2s;
        }
        .bento-input:focus {
          border-color: #2ECC71;
        }
        .custom-select-container {
          position: relative;
          width: 100%;
        }
        .custom-select-trigger {
          width: 100%;
          padding: 16px 24px;
          border-radius: 9999px;
          border: 1px solid #E5E7EB;
          background-color: #FAFAFA;
          font-size: 16px;
          font-weight: 600;
          color: #1C1C1C;
          display: flex;
          justify-content: space-between;
          align-items: center;
          cursor: pointer;
          transition: border-color 0.2s, background-color 0.2s;
        }
        .custom-select-trigger:hover, .custom-select-container.open .custom-select-trigger {
          border-color: #2ECC71;
          background-color: #FFFFFF;
        }
        .custom-select-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          right: 0;
          background-color: #FFFFFF;
          border-radius: 24px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.08);
          border: 1px solid #E5E7EB;
          overflow: hidden;
          z-index: 50;
          opacity: 0;
          visibility: hidden;
          transform: translateY(-10px);
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .custom-select-container.open .custom-select-dropdown {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }
        .custom-select-option {
          padding: 16px 24px;
          cursor: pointer;
          font-weight: 500;
          color: #6B6B6B;
          transition: background-color 0.1s, color 0.1s;
        }
        .custom-select-option:hover {
          background-color: #FAFAFA;
          color: #1C1C1C;
        }
        .custom-select-option.selected {
          background-color: #ECFDF5;
          color: #059669;
          font-weight: 600;
        }
        .bento-card-title {
          font-size: 26px;
          font-weight: 700;
          color: #1C1C1C;
          margin: 0 0 12px 0;
          font-family: 'Poppins', sans-serif;
          letter-spacing: -0.01em;
        }
        .bento-card-desc {
          font-size: 16px;
          color: #6B6B6B;
          line-height: 1.5;
          margin: 0 0 32px 0;
        }
        .search-form {
          display: flex;
          gap: 12px;
          margin-top: auto;
        }
        .submit-arrow {
          background-color: #2ECC71;
          border: none;
          border-radius: 50%;
          width: 52px;
          height: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          cursor: pointer;
          flex-shrink: 0;
          transition: transform 0.2s;
        }
        .submit-arrow:hover {
          transform: scale(0.95);
        }
        .bento-dropzone {
          border: 2px dashed #E5E7EB;
          border-radius: 24px;
          padding: 40px 24px;
          text-align: center;
          background-color: #FAFAFA;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: auto;
        }
        .bento-dropzone:hover {
          background-color: #F4EBE1;
          border-color: #2ECC71;
        }
      `}</style>

      <div className="bento-dashboard">
        {/* Hero Section */}
        <div className="bento-hero cascade-card" style={{ animationDelay: '150ms' }}>
          <h1>Intelligent PCB<br/>Diagnostics.</h1>
          <button 
            className="bento-btn-primary" 
            onClick={() => {
              document.getElementById('main-bento-grid').scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Start Quick Scan <ArrowRight size={20} />
          </button>
        </div>

        {/* Main Content Area */}
        <div className="bento-content" id="main-bento-grid">
          
          {/* Blueprint Selection Section (Always visible) */}
          <div style={{ width: '100%', maxWidth: '1200px', margin: '-80px auto 40px auto' }}>
            <div className="bento-card cascade-card" style={{ maxWidth: selectedDesignId ? '100%' : '600px', margin: '0 auto', transition: 'max-width 0.3s ease', textAlign: selectedDesignId ? 'left' : 'center', animationDelay: '225ms' }}>
              <h2 className="bento-card-title">{selectedDesignId ? 'Active Blueprint' : 'Select a PCB Blueprint'}</h2>
              <p className="bento-card-desc">The AI will reference this specific PCB blueprint for all diagnostic operations.</p>
              
              <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className={`custom-select-container ${isDropdownOpen ? 'open' : ''}`} ref={dropdownRef} style={{ textAlign: 'left' }}>
                  <div 
                    className="custom-select-trigger" 
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  >
                    <span>
                      {selectedDesignId 
                        ? designs.find(d => d.id === selectedDesignId)?.name || 'Choose a PCB Blueprint...'
                        : 'Choose a PCB Blueprint...'
                      }
                    </span>
                    <ChevronDown size={20} color="#6B6B6B" style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                  </div>
                  
                  <div className="custom-select-dropdown">
                    <div 
                      className={`custom-select-option ${!selectedDesignId ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedDesignId('');
                        setIsDropdownOpen(false);
                      }}
                    >
                      Clear Selection...
                    </div>
                    {designs.map(design => (
                      <div 
                        key={design.id}
                        className={`custom-select-option ${selectedDesignId === design.id ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedDesignId(design.id);
                          setIsDropdownOpen(false);
                        }}
                      >
                        {design.name}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Diagnostic Options (Only visible if blueprint is selected) */}
          {selectedDesignId && (
            <div className="bento-grid" style={{ marginTop: '0', gridTemplateColumns: 'repeat(2, 1fr)' }}>
              
              {/* Card 1: Quick Diagnosis */}
              <div className="bento-card cascade-card" style={{ animationDelay: '300ms' }}>
                <h2 className="bento-card-title">Quick Diagnosis</h2>
                <p className="bento-card-desc">Instantly identify specific PCB issues by entering an exact error code or symptom description.</p>
                
                <form onSubmit={handleSingleSearch} className="search-form">
                  <input
                    id="quick-scan"
                    type="text"
                    className="bento-input"
                    value={errorCodeQuery}
                    onChange={e => setErrorCodeQuery(e.target.value)}
                    placeholder="Enter error code..."
                  />
                  <button type="submit" className="submit-arrow" title="Analyze">
                    <Search size={20} />
                  </button>
                </form>
              </div>

              {/* Card 2: Batch Processing */}
              <div className="bento-card cascade-card" style={{ animationDelay: '375ms' }}>
                <h2 className="bento-card-title">Batch Processing</h2>
                <p className="bento-card-desc">Upload a CSV file of machine logs to generate repair suggestions for multiple faulty boards at once.</p>
                
                <div 
                  {...getRootProps()} 
                  className="bento-dropzone"
                  style={{ cursor: isBatchProcessing ? 'not-allowed' : 'pointer' }}
                >
                  <input {...getInputProps()} />
                  
                  {isBatchProcessing ? (
                    <>
                      <div style={{ color: '#2ECC71', marginBottom: '8px' }}>
                        <svg className="animate-spin" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="12" y1="2" x2="12" y2="6"></line>
                          <line x1="12" y1="18" x2="12" y2="22"></line>
                          <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                          <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                          <line x1="2" y1="12" x2="6" y2="12"></line>
                          <line x1="18" y1="12" x2="22" y2="12"></line>
                          <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
                          <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
                        </svg>
                      </div>
                      <span style={{ fontSize: '15px', fontWeight: '600', color: '#1C1C1C' }}>Processing Batch...</span>
                    </>
                  ) : batchJobId ? (
                    <>
                      <CheckCircle2 size={32} color="#2ECC71" />
                      <span style={{ fontSize: '15px', fontWeight: '600', color: '#1C1C1C' }}>Batch Complete!</span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); navigate(`/reports/master?jobId=${batchJobId}&pcbDesignId=${selectedDesignId}`); }} 
                        className="bento-btn-primary" 
                        style={{ padding: '8px 16px', fontSize: '14px', marginTop: '12px' }}
                      >
                        View Report
                      </button>
                    </>
                  ) : (
                    <>
                      <CloudUpload size={32} color="#2ECC71" />
                      <span style={{ fontSize: '15px', fontWeight: '600', color: '#1C1C1C' }}>
                        Drop CSV file here
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Past Reports Area */}
          <div className="cascade-card" style={{ width: '100%', maxWidth: '1200px', marginTop: '80px', animationDelay: '450ms' }}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1C1C1C', marginBottom: '24px', fontFamily: 'Poppins, sans-serif' }}>Recent Batch Reports</h2>
            {pastJobs.length === 0 ? (
              <p style={{ color: '#6B6B6B' }}>No historical batch reports found.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                {pastJobs.map((job, index) => {
                  const batchNum = pastJobs.length - index;
                  return (
                    <div key={job.jobId} style={{ background: '#FAFAFA', border: '1px solid #E5E7EB', borderRadius: '24px', padding: '24px', display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <span style={{ fontWeight: '700', color: '#1C1C1C', fontSize: '18px' }}>Batch #{batchNum}</span>
                        <span style={{ fontSize: '12px', color: '#6B6B6B', backgroundColor: '#E5E7EB', padding: '4px 8px', borderRadius: '9999px' }}>
                          {new Date(job.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', fontSize: '14px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ color: '#6B6B6B' }}>Total</span>
                          <span style={{ fontWeight: '600', color: '#1C1C1C' }}>{job.totalBoards}</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ color: '#6B6B6B' }}>Healthy</span>
                          <span style={{ fontWeight: '600', color: '#2ECC71' }}>{job.healthyBoards}</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ color: '#6B6B6B' }}>Faulty</span>
                          <span style={{ fontWeight: '600', color: '#EF4444' }}>{job.faultyBoards}</span>
                        </div>
                      </div>

                      <button
                        className="bento-btn-outline"
                        onClick={() => navigate(`/reports/master?jobId=${job.jobId}&batchNum=${batchNum}&pcbDesignId=${selectedDesignId}`)}
                        style={{ marginTop: 'auto', width: '100%' }}
                      >
                        View Full Report
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
