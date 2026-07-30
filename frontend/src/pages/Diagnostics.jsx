import React, { useState, useEffect, useCallback } from 'react';
import { Search, ArrowRight, Upload, FileText, X, File, FileUp, Trash2 } from 'lucide-react';
import { useDropzone } from 'react-dropzone';

export default function Diagnostics({ designs, selectedDesignId, setSelectedDesignId, refreshDesigns }) {
  const [errorCodeQuery, setErrorCodeQuery] = useState('');

  // Batch processing state
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [selectedBatchFile, setSelectedBatchFile] = useState(null);
  const [batchJobId, setBatchJobId] = useState(null);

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

    // Open tab synchronously to bypass popup blocker
    const newTab = window.open('about:blank', '_blank');

    fetch(`http://localhost:8080/api/v1/ai/jobs/recommendations?pcbDesignId=${selectedDesignId}&errorCode=${errorCodeQuery}`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(data => {
        if (data.jobId) {
          newTab.location.href = `/diagnosis/results?jobId=${data.jobId}`;
        } else {
          newTab.close();
          alert("Failed to create diagnostic job");
        }
      })
      .catch(err => {
        console.error(err);
        newTab.close();
        alert("Failed to run diagnosis");
      });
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
          if (data.jobId) {
            setBatchJobId(data.jobId);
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

          {batchJobId && (
            <div style={{ marginTop: '24px', padding: '24px', backgroundColor: '#f0fdf4', borderRadius: '12px', border: '1px solid #bbf7d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: '0 0 8px 0', color: '#166534' }}>Batch Processing Complete!</h3>
                <p style={{ margin: 0, color: '#15803d' }}>Your batch diagnosis report is ready to view.</p>
              </div>
              <button 
                className="pill-button btn-primary"
                onClick={() => {
                  const newTab = window.open('about:blank', '_blank');
                  newTab.location.href = `/reports/master?jobId=${batchJobId}`;
                }}
                style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', padding: '12px 24px', fontWeight: 'bold' }}
              >
                View Master Report <ArrowRight size={18} style={{ marginLeft: '8px' }} />
              </button>
            </div>
          )}
        </div>

      </div>
    );
  }
