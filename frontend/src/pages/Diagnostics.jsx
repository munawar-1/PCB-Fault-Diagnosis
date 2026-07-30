import React, { useState, useEffect, useCallback } from 'react';
import { Search, ArrowRight, Upload, FileText, X, File, FileUp, Trash2 } from 'lucide-react';
import { useDropzone } from 'react-dropzone';

export default function Diagnostics({ designs, selectedDesignId, setSelectedDesignId, refreshDesigns }) {
  const [errorCodeQuery, setErrorCodeQuery] = useState('');
  const [recommendations, setRecommendations] = useState([]);

  // Batch processing state
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [batchReports, setBatchReports] = useState({});
  const [selectedBoardReport, setSelectedBoardReport] = useState(null);
  const [selectedBatchFile, setSelectedBatchFile] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setRecommendations([]);
    setBatchReports({});
    setSelectedBoardReport(null);
    setSelectedBatchFile(null);
    setSearchQuery('');
    if (selectedDesignId) {
      fetchReports();
    }
  }, [selectedDesignId]);

  const fetchReports = () => {
    fetch(`http://localhost:8080/api/v1/ai/reports?pcbDesignId=${selectedDesignId}`)
      .then(res => res.json())
      .then(data => setBatchReports(data))
      .catch(err => console.error(err));
  };

  const handleSingleSearch = (e) => {
      e.preventDefault();
      if (!selectedDesignId || !errorCodeQuery) {
        alert("Please select a PCB Blueprint and enter an error code.");
        return;
      }
      fetch(`http://localhost:8080/api/v1/ai/recommendations?pcbDesignId=${selectedDesignId}&errorCode=${errorCodeQuery}`)
        .then(res => res.json())
        .then(data => setRecommendations(data))
        .catch(err => console.error(err));
    };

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

      fetch('http://localhost:8080/api/v1/ai/batch-recommendations', {
        method: 'POST',
        body: formData,
      })
        .then(res => {
          if (!res.ok) throw new Error("Batch processing failed");
          return res.json();
        })
        .then(data => {
          fetchReports();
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

    const fetchBoardReport = (boardId) => {
      fetch(`http://localhost:8080/api/v1/ai/reports/${boardId}?pcbDesignId=${selectedDesignId}`)
        .then(res => res.json())
        .then(data => setSelectedBoardReport(data))
        .catch(err => {
          console.error(err);
          alert("Failed to load report for board " + boardId);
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

        <div className="minimal-section">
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

        <div className="minimal-section" style={{ marginTop: '32px' }}>
          <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>Batch Diagnosis (CSV)</h2>
          <p style={{ color: '#666', marginBottom: '24px' }}>Upload a CSV file containing logs of faulty PCBs to generate repair suggestions for all of them at once.</p>

          {!selectedDesignId ? (
            <div style={{ padding: '48px', border: '2px dashed #ddd', borderRadius: '16px', textAlign: 'center', backgroundColor: '#f9f9f9', color: '#999' }}>
              Please select a PCB Blueprint first to enable batch uploading.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div
                {...getRootProps()}
                style={{
                  border: `2px dashed ${isDragActive ? '#000' : '#ccc'}`,
                  borderRadius: '16px',
                  padding: '48px',
                  textAlign: 'center',
                  backgroundColor: isDragActive ? '#f0f0f0' : '#fafafa',
                  cursor: isBatchProcessing ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  opacity: isBatchProcessing ? 0.6 : 1
                }}
              >
                <input {...getInputProps()} />
                <FileUp size={48} color={isDragActive ? '#000' : '#999'} style={{ marginBottom: '16px' }} />
                {isDragActive ? (
                  <p style={{ fontSize: '18px', fontWeight: '500', margin: 0 }}>Drop the CSV file here...</p>
                ) : (
                  <div>
                    <p style={{ fontSize: '18px', fontWeight: '500', margin: '0 0 8px 0' }}>Drag & drop your CSV file here</p>
                    <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>or click to browse from your computer</p>
                  </div>
                )}
              </div>

              {selectedBatchFile && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', backgroundColor: '#f5f5f5', borderRadius: '12px', border: '1px solid #e0e0e0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <File size={24} color="#666" />
                    <div>
                      <div style={{ fontWeight: '600' }}>{selectedBatchFile.name}</div>
                      <div style={{ fontSize: '14px', color: '#666' }}>{(selectedBatchFile.size / 1024).toFixed(1)} KB</div>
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
        </div>

        {Object.keys(batchReports).length > 0 && (
          <div className="minimal-section" style={{ marginTop: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', position: 'sticky', top: '20px', zIndex: 10, padding: '16px 24px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #eaeaea' }}>
              <h2 style={{ fontSize: '24px', margin: 0 }}>Batch Reports Dashboard</h2>
              <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f5f5f5', borderRadius: '24px', padding: '10px 20px', border: '1px solid #e0e0e0' }}>
                <Search size={20} color="#666" style={{ marginRight: '10px' }} />
                <input
                  type="text"
                  placeholder="Search boards..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '16px', width: '200px' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
              {Object.keys(batchReports).map(category => {
                const boards = batchReports[category];
                const filteredBoards = boards.filter(boardId => boardId.toLowerCase().includes(searchQuery.toLowerCase()));

                if (filteredBoards.length === 0) return null;

                return (
                  <div key={category}>
                    <h3 style={{ fontSize: '20px', marginBottom: '16px', color: '#333', borderBottom: '2px solid #eee', paddingBottom: '8px' }}>{category} <span style={{ fontSize: '14px', color: '#999', fontWeight: 'normal', marginLeft: '8px' }}>({filteredBoards.length})</span></h3>
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                      {filteredBoards.map(boardId => (
                        <button
                          key={boardId}
                          className="pill-button btn-secondary"
                          style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '8px' }}
                          onClick={() => fetchBoardReport(boardId)}
                        >
                          <FileText size={18} />
                          Board {boardId}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {selectedBoardReport && (
          <div className="minimal-section" style={{ marginTop: '32px', border: '1px solid #eaeaea', padding: '32px', borderRadius: '16px', backgroundColor: '#fafafa' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <h2 style={{ fontSize: '28px', margin: 0 }}>Report: Board {selectedBoardReport.boardId}</h2>
              <button onClick={() => setSelectedBoardReport(null)} className="pill-button btn-secondary" style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <X size={20} /> Close Report
              </button>
            </div>

            {selectedBoardReport.errors && selectedBoardReport.errors.length > 0 ? (
              <div className="minimal-grid">
                {selectedBoardReport.errors.map((err, i) => (
                  <div key={i} className="result-card" style={{ backgroundColor: '#fff' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                      <div className="high-contrast-text">{err.errorCode}</div>
                      <div style={{ fontSize: '18px', fontWeight: '800', color: err.aiMatchScore > 0.8 ? '#4caf50' : '#ff9800' }}>
                        {(err.aiMatchScore * 100).toFixed(0)}% Match
                      </div>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <span style={{ color: '#666', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Test Point</span>
                      <div style={{ fontSize: '20px', fontWeight: '600', marginTop: '4px' }}>{err.testPoint}</div>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <span style={{ color: '#666', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Symptom</span>
                      <div style={{ fontSize: '16px', marginTop: '4px', color: '#444' }}>{err.symptom}</div>
                    </div>

                    <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #eaeaea' }}>
                      <span style={{ color: '#666', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Recommended Repair</span>
                      <p style={{ fontSize: '18px', marginTop: '12px', lineHeight: '1.6', color: '#111' }}>{err.aiRecommendedFix}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '18px', color: '#666' }}>No errors found on this board. It appears to be functioning correctly.</p>
            )}
          </div>
        )}

        {recommendations.length > 0 && !selectedBoardReport && (
          <div className="minimal-grid" style={{ marginTop: '32px' }}>
            {recommendations.map((rec, i) => (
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
            ))}
          </div>
        )}
      </div>
    );
  }
