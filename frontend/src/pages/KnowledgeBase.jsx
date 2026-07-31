import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Trash2, FileUp } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';

export default function KnowledgeBase({ designs, selectedDesignId, setSelectedDesignId, refreshDesigns }) {
  const [newName, setNewName] = useState('');
  
  const [isHistoryUploading, setIsHistoryUploading] = useState(false);
  const [historyResult, setHistoryResult] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName) return;
    
    fetchWithAuth('http://localhost:8080/api/v1/pcb-designs', {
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

  const handleDeleteDesign = (designId) => {
    if (window.confirm("Are you sure you want to delete this PCB Blueprint? This will also permanently delete all associated test points, historical repair notes, and batch reports.")) {
      fetchWithAuth(`http://localhost:8080/api/v1/pcb-designs/${designId}`, {
        method: 'DELETE',
      })
      .then(res => {
        if (!res.ok) throw new Error("Failed to delete design");
        if (selectedDesignId === designId) {
          setSelectedDesignId('');
        }
        refreshDesigns();
      })
      .catch(err => {
        console.error(err);
        alert("Failed to delete PCB Blueprint.");
      });
    }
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
    
    fetchWithAuth('http://localhost:8080/api/v1/ai/historical-upload', {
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
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Create a new context to silo machine data.</p>
          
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
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Train the vector database using historical CSV data for an existing blueprint.</p>
          
          <select
            className="pill-select"
            style={{ width: '100%', marginBottom: '20px' }}
            value={selectedDesignId}
            onChange={e => setSelectedDesignId(e.target.value)}
          >
            <option value="">Select Target PCB Blueprint...</option>
            {designs.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          <div 
            {...getRootProps()} 
            className={`massive-dropzone ${isDragActive ? 'active' : ''}`}
            style={{ opacity: !selectedDesignId ? 0.5 : 1, cursor: !selectedDesignId ? 'not-allowed' : 'pointer' }}
          >
            <input {...getInputProps()} disabled={!selectedDesignId} />
            {isHistoryUploading ? (
              <h3>Processing...</h3>
            ) : !selectedDesignId ? (
              <h3>Select a Blueprint Above First</h3>
            ) : (
              <h3>Drag & Drop Machine Logs</h3>
            )}
            <p style={{ color: 'var(--text-secondary)' }}>
              {!selectedDesignId ? "Choose an existing PCB blueprint from the dropdown to start training" : "or click to browse CSV files"}
            </p>
          </div>
          
          {historyResult && (
            <div style={{ marginTop: '24px', fontWeight: '600', padding: '16px', borderRadius: '12px', backgroundColor: historyResult.startsWith('Success') ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)', border: `1px solid ${historyResult.startsWith('Success') ? '#10b981' : '#ef4444'}`, color: historyResult.startsWith('Success') ? '#34d399' : '#f87171' }}>
              {historyResult}
            </div>
          )}
        </div>
      </div>

      {/* Section C (Admin) */}
      <div className="minimal-section" style={{ marginTop: '32px' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>Manage Blueprints (Admin)</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {designs.map(d => (
            <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', backgroundColor: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)' }}>{d.name}</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => {
                    setSelectedDesignId(d.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="pill-button btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '14px' }}
                >
                  <FileUp size={16} style={{ marginRight: '6px' }} />
                  Select for Upload
                </button>
                <button 
                  onClick={() => handleDeleteDesign(d.id)}
                  className="pill-button btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '14px', color: '#f87171', border: '1px solid #7f1d1d', backgroundColor: 'rgba(127, 29, 29, 0.2)' }}
                >
                  <Trash2 size={16} style={{ marginRight: '6px' }} />
                  Delete
                </button>
              </div>
            </div>
          ))}
          {designs.length === 0 && (
            <p style={{ color: 'var(--text-secondary)' }}>No PCB Blueprints exist.</p>
          )}
        </div>
      </div>
    </div>
  );
}
