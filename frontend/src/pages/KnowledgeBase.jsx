import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Trash2, FileUp, ChevronDown } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';

export default function KnowledgeBase({ designs, selectedDesignId, setSelectedDesignId, refreshDesigns }) {
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  
  const [isHistoryUploading, setIsHistoryUploading] = useState(false);
  const [historyResult, setHistoryResult] = useState('');
  
  const [isBomUploading, setIsBomUploading] = useState(false);
  const [bomResult, setBomResult] = useState('');

  const [isImageUploading, setIsImageUploading] = useState(false);
  const [imageResult, setImageResult] = useState('');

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

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName) return;
    
    fetchWithAuth('http://localhost:8080/api/v1/pcb-designs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, description: newDescription || 'Added via Minimalist UI' })
    })
    .then(res => res.json())
    .then(() => {
      setNewName('');
      setNewDescription('');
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

  const { getRootProps: getHistoryProps, getInputProps: getHistoryInputProps, isDragActive: isHistoryDragActive } = useDropzone({ 
    onDrop,
    accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.csv'] }
  });

  const onDropBom = useCallback((acceptedFiles) => {
    if (!selectedDesignId) {
      alert("Please select a PCB Blueprint on the Diagnostics page first.");
      return;
    }
    const file = acceptedFiles[0];
    if (!file) return;

    setIsBomUploading(true);
    setBomResult('');
    
    const formData = new FormData();
    formData.append('file', file);
    
    fetchWithAuth(`http://localhost:8080/api/v1/pcb-designs/${selectedDesignId}/bom`, {
      method: 'POST',
      body: formData
    })
    .then(async res => {
      const text = await res.text();
      if (!res.ok) throw new Error(text);
      setBomResult("Success: " + text);
    })
    .catch(err => {
      console.error(err);
      setBomResult("Error: " + err.message);
    })
    .finally(() => setIsBomUploading(false));
  }, [selectedDesignId]);

  const { getRootProps: getBomProps, getInputProps: getBomInputProps, isDragActive: isBomDragActive } = useDropzone({ 
    onDrop: onDropBom,
    accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.csv'] }
  });

  const onDropImage = useCallback((acceptedFiles) => {
    if (!selectedDesignId) {
      alert("Please select a PCB Blueprint on the Diagnostics page first.");
      return;
    }
    const file = acceptedFiles[0];
    if (!file) return;

    setIsImageUploading(true);
    setImageResult('');
    
    const formData = new FormData();
    formData.append('file', file);
    
    fetchWithAuth(`http://localhost:8080/api/v1/pcb-designs/${selectedDesignId}/image`, {
      method: 'POST',
      body: formData
    })
    .then(async res => {
      if (!res.ok) throw new Error("Failed to upload image");
      setImageResult("Success: Image uploaded successfully.");
      refreshDesigns();
    })
    .catch(err => {
      console.error(err);
      setImageResult("Error: " + err.message);
    })
    .finally(() => setIsImageUploading(false));
  }, [selectedDesignId]);

  const { getRootProps: getImageProps, getInputProps: getImageInputProps, isDragActive: isImageDragActive } = useDropzone({ 
    onDrop: onDropImage,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg'] }
  });



  return (
    <>
      <style>{`
        body { background-color: #F4EBE1 !important; margin: 0; font-family: 'Inter', sans-serif; }
        .kb-card {
          background-color: #FFFFFF;
          border-radius: 24px;
          padding: 40px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05);
          display: flex;
          flex-direction: column;
        }
        .kb-title {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 800;
          color: #1C1C1C;
          margin-bottom: 16px;
        }
        .kb-desc {
          font-size: 16px;
          color: #6B6B6B;
          margin-bottom: 32px;
          line-height: 1.6;
        }
        .kb-input {
          width: 100%;
          padding: 16px 24px;
          border-radius: 9999px;
          border: 1px solid #E5E7EB;
          background-color: #F9F9F9;
          font-size: 15px;
          outline: none;
          color: #1C1C1C;
          transition: border-color 0.2s;
        }
        .kb-input:focus {
          border-color: #2ECC71;
          background-color: #FFFFFF;
        }
        .custom-select-container {
          position: relative;
          width: 100%;
          margin-bottom: 24px;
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
        .kb-btn-primary {
          width: 100%;
          padding: 16px 24px;
          background-color: #2ECC71;
          color: #FFFFFF;
          border: none;
          border-radius: 9999px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s, background-color 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .kb-btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          background-color: #27AE60;
        }
      `}</style>
      
      <div className="page-container" style={{ padding: '40px 64px' }}>
        <div style={{ marginBottom: '48px' }}>
          <h1 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '48px', fontWeight: '800', color: '#1C1C1C', margin: 0, letterSpacing: '-0.02em' }}>Knowledge Base</h1>
          <p style={{ color: '#6B6B6B', fontSize: '18px', marginTop: '12px' }}>Manage PCB Blueprints and train the AI with historical data.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '32px', marginBottom: '64px' }}>
          
          {/* Card 1: Add New Blueprint */}
          <div className="kb-card">
            <h2 className="kb-title">1. Register PCB Design</h2>
            <p className="kb-desc">
              Create a new profile for a PCB model before uploading its repair history. This keeps the AI's recommendations accurate and separate.
            </p>
            
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: 'auto' }}>
              <input 
                type="text" 
                className="kb-input" 
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Blueprint Name" 
              />
              <textarea 
                className="kb-input" 
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
                placeholder="Description" 
                rows={3}
                style={{ resize: 'vertical' }}
              />
              <button type="submit" className="kb-btn-primary">
                Create Blueprint
              </button>
            </form>
          </div>

          {/* Card 2: Bulk AI Training Upload */}
          <div className="kb-card">
            <h2 className="kb-title">2. Upload Historical Data</h2>
            <p className="kb-desc">
              Upload a CSV containing resolved error logs to train the AI.
            </p>
            
            <div style={{ marginTop: 'auto' }}>
              <div className={`custom-select-container ${isDropdownOpen ? 'open' : ''}`} ref={dropdownRef}>
                <div 
                  className="custom-select-trigger" 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <span>
                    {selectedDesignId 
                      ? designs.find(d => d.id === selectedDesignId)?.name || 'Select Target PCB Blueprint...'
                      : 'Select Target PCB Blueprint...'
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
                    Select Target PCB Blueprint...
                  </div>
                  {designs.map(d => (
                    <div 
                      key={d.id} 
                      className={`custom-select-option ${selectedDesignId === d.id ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedDesignId(d.id);
                        setIsDropdownOpen(false);
                      }}
                    >
                      {d.name}
                    </div>
                  ))}
                </div>
              </div>

              <div 
                {...getHistoryProps()} 
                style={{
                  border: !selectedDesignId ? '2px dashed #D1D5DB' : `2px dashed ${isHistoryDragActive ? '#2ECC71' : '#E5E7EB'}`,
                  borderRadius: '20px',
                  padding: '40px 24px',
                  textAlign: 'center',
                  backgroundColor: !selectedDesignId ? '#F8F6F3' : (isHistoryDragActive ? '#F0FDF4' : '#FAFAFA'),
                  cursor: !selectedDesignId ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px'
                }}
              >
                <input {...getHistoryInputProps()} disabled={!selectedDesignId} />
                
                {!selectedDesignId ? (
                  <>
                    <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: '#E5E7EB', display: 'inline-flex' }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6B6B6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1C1C1C', margin: 0 }}>Select a Blueprint Above First</h3>
                    <p style={{ fontSize: '14px', color: '#6B6B6B', margin: 0 }}>Choose an existing PCB blueprint from the dropdown to start training.</p>
                  </>
                ) : isHistoryUploading ? (
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1C1C1C', margin: 0 }}>Processing...</h3>
                ) : (
                  <>
                    <FileUp size={32} color={isHistoryDragActive ? '#2ECC71' : '#6B6B6B'} />
                    <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1C1C1C', margin: 0 }}>Drag & Drop Machine Logs</h3>
                    <p style={{ fontSize: '14px', color: '#6B6B6B', margin: 0 }}>or click to browse CSV files</p>
                  </>
                )}
              </div>
              
              {historyResult && (
                <div style={{ marginTop: '24px', fontWeight: '600', padding: '16px', borderRadius: '16px', backgroundColor: historyResult.startsWith('Success') ? '#ECFDF5' : '#FEF2F2', border: `1px solid ${historyResult.startsWith('Success') ? '#10B981' : '#EF4444'}`, color: historyResult.startsWith('Success') ? '#059669' : '#DC2626' }}>
                  {historyResult}
                </div>
              )}
            </div>
          </div>

          {/* Card 3: BOM Upload */}
          <div className="kb-card">
            <h2 className="kb-title">3. Upload Bill of Materials</h2>
            <p className="kb-desc">
              Upload a BOM CSV (Component_Name, Part_Number, Reference_Designator) to map test points to physical parts.
            </p>
            <div style={{ marginTop: 'auto' }}>
              <div 
                {...getBomProps()} 
                style={{
                  border: !selectedDesignId ? '2px dashed #D1D5DB' : `2px dashed ${isBomDragActive ? '#2ECC71' : '#E5E7EB'}`,
                  borderRadius: '20px',
                  padding: '40px 24px',
                  textAlign: 'center',
                  backgroundColor: !selectedDesignId ? '#F8F6F3' : (isBomDragActive ? '#F0FDF4' : '#FAFAFA'),
                  cursor: !selectedDesignId ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  minHeight: '232px'
                }}
              >
                <input {...getBomInputProps()} disabled={!selectedDesignId} />
                
                {!selectedDesignId ? (
                  <>
                    <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: '#E5E7EB', display: 'inline-flex' }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6B6B6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1C1C1C', margin: 0 }}>Select a Blueprint</h3>
                  </>
                ) : isBomUploading ? (
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1C1C1C', margin: 0 }}>Processing...</h3>
                ) : (
                  <>
                    <FileUp size={32} color={isBomDragActive ? '#2ECC71' : '#6B6B6B'} />
                    <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1C1C1C', margin: 0 }}>Drag & Drop BOM CSV</h3>
                    <p style={{ fontSize: '14px', color: '#6B6B6B', margin: 0 }}>or click to browse</p>
                  </>
                )}
              </div>
              
              {bomResult && (
                <div style={{ marginTop: '24px', fontWeight: '600', padding: '16px', borderRadius: '16px', backgroundColor: bomResult.startsWith('Success') ? '#ECFDF5' : '#FEF2F2', border: `1px solid ${bomResult.startsWith('Success') ? '#10B981' : '#EF4444'}`, color: bomResult.startsWith('Success') ? '#059669' : '#DC2626' }}>
                  {bomResult}
                </div>
              )}
            </div>
          </div>

          {/* Card 4: Image Upload */}
          <div className="kb-card">
            <h2 className="kb-title">4. Upload PCB Image</h2>
            <p className="kb-desc">
              Upload an image of the PCB to be used in the Interactive Mapper for setting component coordinates.
            </p>
            <div style={{ marginTop: 'auto' }}>
              <div 
                {...getImageProps()} 
                style={{
                  border: !selectedDesignId ? '2px dashed #D1D5DB' : `2px dashed ${isImageDragActive ? '#2ECC71' : '#E5E7EB'}`,
                  borderRadius: '20px',
                  padding: '40px 24px',
                  textAlign: 'center',
                  backgroundColor: !selectedDesignId ? '#F8F6F3' : (isImageDragActive ? '#F0FDF4' : '#FAFAFA'),
                  cursor: !selectedDesignId ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  minHeight: '232px'
                }}
              >
                <input {...getImageInputProps()} disabled={!selectedDesignId} />
                
                {!selectedDesignId ? (
                  <>
                    <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: '#E5E7EB', display: 'inline-flex' }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6B6B6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1C1C1C', margin: 0 }}>Select a Blueprint</h3>
                  </>
                ) : isImageUploading ? (
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1C1C1C', margin: 0 }}>Processing...</h3>
                ) : (
                  <>
                    <FileUp size={32} color={isImageDragActive ? '#2ECC71' : '#6B6B6B'} />
                    <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1C1C1C', margin: 0 }}>Drag & Drop Image</h3>
                    <p style={{ fontSize: '14px', color: '#6B6B6B', margin: 0 }}>or click to browse (.jpg, .png)</p>
                  </>
                )}
              </div>
              
              {imageResult && (
                <div style={{ marginTop: '24px', fontWeight: '600', padding: '16px', borderRadius: '16px', backgroundColor: imageResult.startsWith('Success') ? '#ECFDF5' : '#FEF2F2', border: `1px solid ${imageResult.startsWith('Success') ? '#10B981' : '#EF4444'}`, color: imageResult.startsWith('Success') ? '#059669' : '#DC2626' }}>
                  {imageResult}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section C (Admin) */}
        <div style={{ marginTop: '48px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1C1C1C', marginBottom: '24px', fontFamily: 'Poppins, sans-serif' }}>Manage Blueprints (Admin)</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {designs.map(d => (
              <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px', backgroundColor: '#FFFFFF', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                <span style={{ fontSize: '18px', fontWeight: '600', color: '#1C1C1C' }}>{d.name}</span>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    onClick={() => {
                      setSelectedDesignId(d.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    style={{ padding: '12px 20px', borderRadius: '9999px', backgroundColor: '#F9F9F9', border: '1px solid #E5E7EB', color: '#1C1C1C', fontWeight: '600', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <FileUp size={16} /> Select
                  </button>
                  <button 
                    onClick={() => handleDeleteDesign(d.id)}
                    style={{ padding: '12px 20px', borderRadius: '9999px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontWeight: '600', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            ))}
            {designs.length === 0 && (
              <p style={{ color: '#6B6B6B' }}>No PCB Blueprints exist.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
