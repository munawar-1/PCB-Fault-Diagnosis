import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Trash2, FileUp, ChevronDown, Save, Brain, Database, CheckCircle2, History } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';

export default function KnowledgeBase({ designs, selectedDesignId, setSelectedDesignId, refreshDesigns }) {
  // Create Form State
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [bomFile, setBomFile] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // Historical Training State
  const [isHistoryUploading, setIsHistoryUploading] = useState(false);
  const [historicalNotes, setHistoricalNotes] = useState([]);
  const [showTraining, setShowTraining] = useState(false);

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

  // Fetch historical notes when design changes or after new upload
  useEffect(() => {
    if (selectedDesignId) {
      fetchWithAuth(`http://localhost:8080/api/v1/ai/historical-notes?pcbDesignId=${selectedDesignId}`)
        .then(res => res.json())
        .then(data => setHistoricalNotes(data || []))
        .catch(err => console.error("Failed to fetch historical notes", err));
    } else {
      setHistoricalNotes([]);
      setShowTraining(false);
    }
  }, [selectedDesignId, isHistoryUploading]);

  const handleSaveBlueprint = async (e) => {
    e.preventDefault();
    if (!newName) {
      alert("Please enter a Blueprint Name.");
      return;
    }
    if (!bomFile || !imageFile) {
      alert("Please provide both a BOM CSV and a PCB Image to complete the blueprint.");
      return;
    }

    setIsSaving(true);
    try {
      // 1. Create Blueprint
      const createRes = await fetchWithAuth('http://localhost:8080/api/v1/pcb-designs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, description: newDescription || 'Added via Unified UI' })
      });
      if (!createRes.ok) throw new Error("Failed to create blueprint");
      const designData = await createRes.json();
      const newDesignId = designData.id;

      // 2. Upload BOM
      const bomData = new FormData();
      bomData.append('file', bomFile);
      const bomRes = await fetchWithAuth(`http://localhost:8080/api/v1/pcb-designs/${newDesignId}/bom`, {
        method: 'POST',
        body: bomData
      });
      if (!bomRes.ok) throw new Error(await bomRes.text());

      // 3. Upload Image
      const imgData = new FormData();
      imgData.append('file', imageFile);
      const imgRes = await fetchWithAuth(`http://localhost:8080/api/v1/pcb-designs/${newDesignId}/image`, {
        method: 'POST',
        body: imgData
      });
      if (!imgRes.ok) throw new Error("Failed to upload image");

      // Success
      setNewName('');
      setNewDescription('');
      setBomFile(null);
      setImageFile(null);
      refreshDesigns();
      setSelectedDesignId(newDesignId);
      alert("Blueprint saved successfully!");

    } catch (err) {
      console.error(err);
      alert("Error saving blueprint: " + err.message);
    } finally {
      setIsSaving(false);
    }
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

  const onDropHistory = useCallback((acceptedFiles) => {
    if (!selectedDesignId) return;
    const file = acceptedFiles[0];
    if (!file) return;

    setIsHistoryUploading(true);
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
      alert("Success: " + text);
    })
    .catch(err => {
      console.error(err);
      alert("Error uploading historical data: " + err.message);
    })
    .finally(() => setIsHistoryUploading(false));
  }, [selectedDesignId]);

  const { getRootProps: getHistoryProps, getInputProps: getHistoryInputProps, isDragActive: isHistoryDragActive } = useDropzone({ 
    onDrop: onDropHistory,
    accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.csv'] },
    multiple: false
  });

  const { getRootProps: getBomProps, getInputProps: getBomInputProps, isDragActive: isBomDragActive } = useDropzone({ 
    onDrop: (files) => setBomFile(files[0]),
    accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.csv'] },
    multiple: false
  });

  const { getRootProps: getImageProps, getInputProps: getImageInputProps, isDragActive: isImageDragActive } = useDropzone({ 
    onDrop: (files) => setImageFile(files[0]),
    accept: { 'image/*': ['.png', '.jpg', '.jpeg'] },
    multiple: false
  });

  const activeDesign = designs.find(d => d.id === selectedDesignId);

  return (
    <>
      <style>{`
        body { background-color: #F4EBE1 !important; margin: 0; }
        .navbar { background-color: transparent !important; border-bottom: none !important; }
        .bento-hero { background-color: #F4EBE1; padding: 60px 24px 160px 24px; text-align: center; }
        .bento-hero h1 { font-family: 'Poppins', sans-serif; font-size: 56px; font-weight: 800; color: #1C1C1C; margin: 0 0 16px 0; letter-spacing: -0.03em; }
        .bento-content { background-color: #FAFAFA; min-height: 800px; border-top-left-radius: 64px; border-top-right-radius: 64px; padding: 0 40px 80px 40px; position: relative; }
        .bento-content::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(0,0,0,0.05), transparent); }
        .bento-card { background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 32px; padding: 48px; box-shadow: 0 12px 40px rgba(0,0,0,0.04), 0 2px 10px rgba(0,0,0,0.02); transition: transform 0.3s ease, box-shadow 0.3s ease; }
        .bento-card:hover { transform: translateY(-4px); box-shadow: 0 20px 60px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.03); border-color: #D1D5DB; }
        .bento-card-title { font-size: 28px; font-weight: 800; color: #1C1C1C; margin: 0 0 12px 0; font-family: 'Poppins', sans-serif; letter-spacing: -0.01em; }
        .bento-card-desc { font-size: 16px; color: #6B6B6B; margin: 0 0 32px 0; line-height: 1.6; }
        .custom-select-container { position: relative; width: 100%; max-width: 600px; margin: 0 auto; text-align: left; z-index: 100; }
        .custom-select-trigger { padding: 16px 24px; border-radius: 9999px; border: 2px solid #E5E7EB; background-color: #FFFFFF; font-size: 16px; font-weight: 600; color: #1C1C1C; display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: all 0.2s; box-shadow: 0 2px 8px rgba(0,0,0,0.02); }
        .custom-select-trigger:hover, .custom-select-container.open .custom-select-trigger { border-color: #2ECC71; background-color: #FFFFFF; box-shadow: 0 4px 12px rgba(46, 204, 113, 0.1); }
        .custom-select-dropdown { position: absolute; top: calc(100% + 8px); left: 0; right: 0; background-color: #FFFFFF; border-radius: 24px; box-shadow: 0 10px 40px rgba(0,0,0,0.08); border: 2px solid #E5E7EB; overflow: hidden; z-index: 50; opacity: 0; visibility: hidden; transform: translateY(-10px); transition: all 0.2s; }
        .custom-select-container.open .custom-select-dropdown { opacity: 1; visibility: visible; transform: translateY(0); }
        .custom-select-option { padding: 16px 24px; cursor: pointer; font-weight: 500; color: #6B6B6B; transition: all 0.1s; }
        .custom-select-option:hover { background-color: #FAFAFA; color: #1C1C1C; }
        .custom-select-option.selected { background-color: #ECFDF5; color: #059669; font-weight: 600; }
        .bento-input { width: 100%; padding: 18px 24px; border-radius: 20px; border: 2px solid #E5E7EB; font-size: 15px; outline: none; background: #FFFFFF; transition: all 0.2s; margin-bottom: 16px; box-sizing: border-box; }
        .bento-input:focus { border-color: #2ECC71; background: #FFFFFF; box-shadow: 0 0 0 4px rgba(46, 204, 113, 0.1); }
        .bento-dropzone { border: 2px dashed #D1D5DB; border-radius: 24px; padding: 48px 24px; text-align: center; background-color: #FAFAFA; cursor: pointer; transition: all 0.2s; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; margin-bottom: 16px; }
        .bento-dropzone:hover { background-color: #F8FDF9; border-color: #2ECC71; transform: translateY(-2px); box-shadow: 0 8px 24px rgba(46, 204, 113, 0.08); }
        .bento-dropzone.active { border-color: #2ECC71; background-color: #ECFDF5; }
        .bento-btn-primary { background-color: #2ECC71; color: #FFFFFF; border: none; border-radius: 9999px; padding: 16px 36px; font-size: 16px; font-weight: 600; cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; justify-content: center; gap: 12px; width: 100%; }
        .bento-btn-primary:hover:not(:disabled) { transform: scale(0.98); background-color: #27AE60; }
        .bento-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
        .table-container { width: 100%; overflow-x: auto; border-radius: 16px; border: 1px solid #E5E7EB; }
        table { width: 100%; border-collapse: collapse; text-align: left; }
        th { padding: 16px; background-color: #FAFAFA; border-bottom: 1px solid #E5E7EB; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: #6B6B6B; }
        td { padding: 16px; border-bottom: 1px solid #E5E7EB; font-size: 14px; color: #1C1C1C; }
        tr:last-child td { border-bottom: none; }
      `}</style>

      <div style={{ fontFamily: "'Inter', sans-serif" }}>
        
        {/* Header Area */}
        <div className="bento-hero">
          <h1>PCB Blueprints & AI Training</h1>
          <p style={{ color: '#6B6B6B', fontSize: '18px', maxWidth: '600px', margin: '0 auto' }}>
            Register new PCB models, map their components, and train the AI engine using historical machine logs.
          </p>
        </div>

        {/* Content Area */}
        <div className="bento-content">
          
          {/* Blueprint Selector */}
          <div style={{ margin: '-40px auto 60px auto', maxWidth: '600px' }}>
            <div className={`custom-select-container ${isDropdownOpen ? 'open' : ''}`} ref={dropdownRef}>
              <div className="custom-select-trigger" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                <span>
                  {selectedDesignId 
                    ? `Managing: ${activeDesign?.name || 'Unknown'}` 
                    : 'Select a Blueprint to Manage...'}
                </span>
                <ChevronDown size={20} color="#6B6B6B" style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
              </div>
              
              <div className="custom-select-dropdown">
                <div 
                  className={`custom-select-option ${!selectedDesignId ? 'selected' : ''}`}
                  onClick={() => { setSelectedDesignId(''); setIsDropdownOpen(false); setShowTraining(false); }}
                >
                  + Create New Blueprint
                </div>
                {designs.map(design => (
                  <div 
                    key={design.id}
                    className={`custom-select-option ${selectedDesignId === design.id ? 'selected' : ''}`}
                    onClick={() => { setSelectedDesignId(design.id); setIsDropdownOpen(false); }}
                  >
                    {design.name}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '40px' }}>
            
            {/* Create / Edit Form */}
            {!selectedDesignId ? (
              <div className="bento-card">
                <h2 className="bento-card-title">Register PCB Design</h2>
                <p className="bento-card-desc">Define a new PCB model, upload its component map (BOM), and provide the high-resolution image used for the Interactive Visualizer.</p>
                
                <form onSubmit={handleSaveBlueprint}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1C1C1C' }}>Blueprint Name</label>
                      <input 
                        className="bento-input" 
                        placeholder="e.g. ESP32 Circuit Mind" 
                        value={newName} 
                        onChange={e => setNewName(e.target.value)} 
                        required 
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1C1C1C' }}>Description</label>
                      <input 
                        className="bento-input" 
                        placeholder="Optional description..." 
                        value={newDescription} 
                        onChange={e => setNewDescription(e.target.value)} 
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1C1C1C' }}>1. Upload BOM (CSV)</label>
                      <div {...getBomProps()} className={`bento-dropzone ${isBomDragActive ? 'active' : ''}`}>
                        <input {...getBomInputProps()} />
                        {bomFile ? (
                          <>
                            <CheckCircle2 size={32} color="#2ECC71" />
                            <span style={{ fontSize: '14px', fontWeight: '600', color: '#1C1C1C' }}>{bomFile.name}</span>
                          </>
                        ) : (
                          <>
                            <FileUp size={32} color="#9CA3AF" />
                            <span style={{ fontSize: '14px', color: '#6B6B6B' }}>Drag & Drop BOM CSV</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1C1C1C' }}>2. Upload PCB Image</label>
                      <div {...getImageProps()} className={`bento-dropzone ${isImageDragActive ? 'active' : ''}`}>
                        <input {...getImageInputProps()} />
                        {imageFile ? (
                          <>
                            <CheckCircle2 size={32} color="#2ECC71" />
                            <span style={{ fontSize: '14px', fontWeight: '600', color: '#1C1C1C' }}>{imageFile.name}</span>
                          </>
                        ) : (
                          <>
                            <FileUp size={32} color="#9CA3AF" />
                            <span style={{ fontSize: '14px', color: '#6B6B6B' }}>Drag & Drop Image</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="bento-btn-primary" disabled={isSaving}>
                    {isSaving ? 'Saving Blueprint...' : <><Save size={20} /> Save Blueprint</>}
                  </button>
                </form>
              </div>
            ) : (
              <div className="bento-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 className="bento-card-title">{activeDesign?.name}</h2>
                  <p className="bento-card-desc" style={{ marginBottom: 0 }}>This blueprint is fully configured. You can train the AI or delete it.</p>
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <button 
                    onClick={() => setShowTraining(!showTraining)}
                    className="bento-btn-primary" 
                    style={{ padding: '12px 24px', width: 'auto' }}
                  >
                    <Brain size={18} /> {showTraining ? 'Hide Training' : 'Train AI about this PCB'}
                  </button>
                  <button 
                    onClick={() => handleDeleteDesign(selectedDesignId)}
                    className="bento-btn-primary" 
                    style={{ backgroundColor: '#FEF2F2', color: '#DC2626', width: 'auto', padding: '12px 24px' }}
                  >
                    <Trash2 size={18} /> Delete
                  </button>
                </div>
              </div>
            )}

            {/* AI Training Section */}
            {selectedDesignId && showTraining && (
              <div className="bento-card" style={{ border: '2px solid #2ECC71', boxShadow: '0 24px 80px rgba(46, 204, 113, 0.12), 0 4px 12px rgba(46, 204, 113, 0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                  <div style={{ background: '#ECFDF5', padding: '12px', borderRadius: '16px' }}>
                    <Brain size={28} color="#2ECC71" />
                  </div>
                  <div>
                    <h2 className="bento-card-title" style={{ marginBottom: '4px' }}>AI Knowledge Base</h2>
                    <p className="bento-card-desc" style={{ marginBottom: 0 }}>Upload historical machine logs and repair notes to populate the Vector Database for this PCB.</p>
                  </div>
                </div>

                <div 
                  {...getHistoryProps()} 
                  className={`bento-dropzone ${isHistoryDragActive ? 'active' : ''}`}
                  style={{ marginBottom: '32px', padding: '60px 24px' }}
                >
                  <input {...getHistoryInputProps()} />
                  {isHistoryUploading ? (
                    <>
                      <div style={{ color: '#2ECC71', marginBottom: '8px' }}>
                        <svg className="animate-spin" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
                      <span style={{ fontSize: '16px', fontWeight: '600', color: '#1C1C1C' }}>Ingesting into Vector Database...</span>
                    </>
                  ) : (
                    <>
                      <Database size={40} color="#2ECC71" />
                      <span style={{ fontSize: '18px', fontWeight: '700', color: '#1C1C1C' }}>Drop Historical Logs CSV</span>
                      <span style={{ fontSize: '14px', color: '#6B6B6B' }}>or click to browse</span>
                    </>
                  )}
                </div>

                <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1C1C1C', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <History size={18} color="#6B6B6B" /> Previously Uploaded Notes ({historicalNotes.length})
                </h3>
                
                {historicalNotes.length === 0 ? (
                  <div style={{ padding: '32px', textAlign: 'center', background: '#FAFAFA', borderRadius: '16px', color: '#6B6B6B' }}>
                    No historical repair notes have been ingested for this blueprint yet.
                  </div>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Component</th>
                          <th>Error Code</th>
                          <th>Symptom</th>
                          <th>Repair Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {historicalNotes.map(note => (
                          <tr key={note.id}>
                            <td style={{ color: '#6B6B6B' }}>{new Date(note.createdAt).toLocaleDateString()}</td>
                            <td style={{ fontWeight: '600' }}>{note.testPointDesignator || '-'}</td>
                            <td><span style={{ background: '#FEF2F2', color: '#DC2626', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: '700' }}>{note.errorCode}</span></td>
                            <td>{note.symptom || '-'}</td>
                            <td>{note.repairText}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
            
          </div>
        </div>
      </div>
    </>
  );
}
