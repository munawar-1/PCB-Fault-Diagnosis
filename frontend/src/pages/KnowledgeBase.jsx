import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

export default function KnowledgeBase({ designs, selectedDesignId, refreshDesigns }) {
  const [newName, setNewName] = useState('');
  
  const [isHistoryUploading, setIsHistoryUploading] = useState(false);
  const [historyResult, setHistoryResult] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName) return;
    
    fetch('http://localhost:8080/api/v1/pcb-designs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, description: 'Added via Minimalist UI' })
    })
    .then(res => res.json())
    .then(() => {
      setNewName('');
      refreshDesigns();
    })
    .catch(err => console.error(err));
  };

  const onDrop = useCallback((acceptedFiles) => {
    if (!selectedDesignId) {
      alert("Please select a PCB Blueprint on the Diagnostics page first.");
      return;
    }
    const file = acceptedFiles[0];
    if (!file) return;

    setIsHistoryUploading(true);
    setHistoryResult('');
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('pcbDesignId', selectedDesignId);
    
    fetch('http://localhost:8080/api/v1/ai/historical-upload', {
      method: 'POST',
      body: formData
    })
    .then(async res => {
      const text = await res.text();
      if (!res.ok) throw new Error(text);
      setHistoryResult("Success: " + text);
    })
    .catch(err => {
      console.error(err);
      setHistoryResult("Error: " + err.message);
    })
    .finally(() => setIsHistoryUploading(false));
  }, [selectedDesignId]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.csv'] }
  });

  return (
    <div className="page-container">
      <div className="action-bar">
        <h1>Knowledge Base</h1>
      </div>

      <div className="minimal-grid">
        {/* Section A */}
        <div>
          <h2 style={{ fontSize: '24px' }}>Add Blueprint</h2>
          <p style={{ color: '#666', marginBottom: '32px' }}>Create a new context to silo machine data.</p>
          
          <form onSubmit={handleCreate} className="flex-col">
            <input 
              type="text" 
              className="pill-input" 
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Blueprint Name" 
            />
            <button type="submit" className="pill-button btn-secondary" style={{ alignSelf: 'flex-start' }}>
              Create Blueprint
            </button>
          </form>
        </div>

        {/* Section B */}
        <div>
          <h2 style={{ fontSize: '24px' }}>Bulk Upload</h2>
          <p style={{ color: '#666', marginBottom: '32px' }}>Train the vector database using historical CSV data.</p>
          
          <div {...getRootProps()} className={`massive-dropzone ${isDragActive ? 'active' : ''}`}>
            <input {...getInputProps()} />
            {isHistoryUploading ? (
              <h3>Processing...</h3>
            ) : (
              <h3>Drag & Drop Machine Logs</h3>
            )}
            <p style={{ color: '#666' }}>or click to browse files</p>
          </div>
          
          {historyResult && (
            <div style={{ marginTop: '24px', fontWeight: '600' }}>
              {historyResult}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
