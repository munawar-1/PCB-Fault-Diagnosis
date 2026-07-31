import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Image as ImageIcon, MapPin, Trash2, ArrowRight, Save, CheckCircle2, ChevronDown } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';

export default function InteractiveMapper({ designs, refreshDesigns }) {
  const [step, setStep] = useState(1);
  
  const [selectedDesignId, setSelectedDesignId] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  const [imageUrl, setImageUrl] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  
  // Mapping State
  const [testPoints, setTestPoints] = useState([]);
  const [currentClick, setCurrentClick] = useState(null); // { x, y, pctX, pctY }
  const [tempLabel, setTempLabel] = useState('');
  const [tempDesc, setTempDesc] = useState('');
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveResult, setSaveResult] = useState('');

  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });

  const imageRef = useRef(null);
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

  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];
    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));

    const reader = new FileReader();
    reader.onload = (e) => setImageBase64(e.target.result);
    reader.readAsDataURL(file);
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg'] },
    multiple: false
  });

  const handleImageClick = (e) => {
    if (!imageRef.current) return;
    const rect = e.target.getBoundingClientRect();
    const displayX = e.clientX - rect.left;
    const displayY = e.clientY - rect.top;
    
    // Calculate percentage for responsive rendering
    const pctX = (displayX / rect.width) * 100;
    const pctY = (displayY / rect.height) * 100;

    // Calculate actual natural coordinates (what firmware cares about)
    const scaleX = imageRef.current.naturalWidth / rect.width;
    const scaleY = imageRef.current.naturalHeight / rect.height;
    const actualX = Math.round(displayX * scaleX);
    const actualY = Math.round(displayY * scaleY);

    setCurrentClick({ x: actualX, y: actualY, pctX, pctY });
    setTempLabel('');
    setTempDesc('');
    
    // Automatically focus the input label
    setTimeout(() => {
      document.getElementById('tp-label-input')?.focus();
    }, 100);
  };

  const handleAddPoint = (e) => {
    e.preventDefault();
    if (!tempLabel || !currentClick) return;
    
    setTestPoints([...testPoints, {
      id: Date.now().toString(),
      label: tempLabel,
      description: tempDesc,
      x_coord: currentClick.x,
      y_coord: currentClick.y,
      pctX: currentClick.pctX,
      pctY: currentClick.pctY
    }]);
    
    setCurrentClick(null);
    setTempLabel('');
    setTempDesc('');
  };

  const handleSelectDesign = (id) => {
    setSelectedDesignId(id);
    setIsDropdownOpen(false);
    
    const design = designs.find(d => d.id === id);
    if (design && design.arBlueprint) {
      try {
        const bp = JSON.parse(design.arBlueprint);
        setImageBase64(bp.board_image_base64);
        setImageUrl(bp.board_image_base64 || bp.board_image);
        // Map existing points to state
        const loadedPoints = (bp.test_points || []).map((tp, idx) => ({
          id: `loaded-${idx}-${Date.now()}`,
          label: tp.label,
          description: tp.description,
          x_coord: tp.x_coord,
          y_coord: tp.y_coord
        }));
        setTestPoints(loadedPoints);
      } catch (e) {
        console.error(e);
      }
    } else {
      setImageUrl(null);
      setImageFile(null);
      setImageBase64(null);
      setTestPoints([]);
    }
  };

  const removePoint = (id) => {
    setTestPoints(testPoints.filter(p => p.id !== id));
  };

  const generateJson = () => {
    const selectedDesign = designs.find(d => d.id === selectedDesignId);
    const config = {
      project_name: selectedDesign ? selectedDesign.name : "Untitled",
      board_image: imageFile ? imageFile.name : "unknown.png",
      board_image_base64: imageBase64,
      test_points: testPoints.map(tp => ({
        label: tp.label,
        description: tp.description,
        x_coord: tp.x_coord,
        y_coord: tp.y_coord
      }))
    };
    return JSON.stringify(config, null, 2);
  };

  const saveToDatabase = async () => {
    if (!selectedDesignId) return;
    setIsSaving(true);
    setSaveResult('');
    
    try {
      const jsonContent = generateJson();
      const res = await fetchWithAuth(`http://localhost:8080/api/v1/pcb-designs/${selectedDesignId}/blueprint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ arBlueprint: jsonContent })
      });
      
      if (!res.ok) throw new Error("Failed to save to database");
      setSaveResult("Success! Blueprint saved directly to the database.");
      if (refreshDesigns) refreshDesigns();
    } catch (err) {
      console.error(err);
      setSaveResult("Error: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <style>{`
        body { 
          background-color: #F4EBE1 !important; 
          margin: 0; 
        }
        .mapper-container {
          font-family: 'Inter', sans-serif;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          padding-bottom: 80px;
        }
        .mapper-hero {
          background-color: #F4EBE1;
          padding: 60px 24px 80px 24px;
          text-align: center;
        }
        .mapper-hero h1 {
          font-family: 'Poppins', sans-serif;
          font-size: 56px;
          font-weight: 800;
          color: #1C1C1C;
          line-height: 1.1;
          margin: 0 0 16px 0;
          letter-spacing: -0.02em;
        }
        .mapper-hero p {
          font-size: 18px;
          color: #6B6B6B;
          max-width: 600px;
          margin: 0 auto;
        }
        .mapper-content {
          background-color: #FFFFFF;
          flex: 1;
          border-radius: 48px;
          padding: 48px;
          margin: 0 40px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.06);
        }
        .bento-card {
          background: #FFFFFF;
          border-radius: 32px;
          padding: 40px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.04);
          border: 1px solid #F3F4F6;
        }
        .mapper-btn-primary {
          background-color: #2ECC71;
          color: #FFFFFF;
          border: none;
          border-radius: 9999px;
          padding: 16px 36px;
          font-size: 18px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s, background-color 0.2s, opacity 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }
        .mapper-btn-primary:hover:not(:disabled) {
          transform: scale(0.98);
          background-color: #27AE60;
        }
        .mapper-btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .mapper-input {
          width: 100%;
          padding: 16px 24px;
          border-radius: 9999px;
          border: 1px solid #E5E7EB;
          font-size: 16px;
          outline: none;
          color: #1C1C1C;
          transition: border-color 0.2s;
          background-color: #FAFAFA;
        }
        .mapper-input:focus {
          border-color: #2ECC71;
          background-color: #FFFFFF;
        }
        .mapper-dropzone {
          border: 2px dashed #E5E7EB;
          border-radius: 24px;
          padding: 60px 24px;
          text-align: center;
          background-color: #FAFAFA;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
        }
        .mapper-dropzone:hover {
          background-color: #F4EBE1;
          border-color: #2ECC71;
        }
        .step-indicator {
          display: flex;
          justify-content: center;
          gap: 24px;
          margin-bottom: 48px;
        }
        .step-bubble {
          padding: 12px 24px;
          border-radius: 9999px;
          font-weight: 600;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s;
        }
        .step-bubble.active {
          background-color: #1C1C1C;
          color: #FFFFFF;
        }
        .step-bubble.completed {
          background-color: #ECFDF5;
          color: #059669;
        }
        .step-bubble.inactive {
          background-color: #F9F9F9;
          color: #9CA3AF;
        }
        
        /* Interactive Map Area */
        .map-workspace {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 40px;
          min-height: 600px;
        }
        .visualizer-container {
          position: relative;
          background-color: #FAFAFA;
          border: 1px solid #E5E7EB;
          border-radius: 24px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: crosshair;
        }
        .visualizer-container img {
          max-width: 100%;
          max-height: 700px;
          object-fit: contain;
          user-select: none;
          pointer-events: auto;
        }
        .marker {
          position: absolute;
          width: 24px;
          height: 24px;
          background-color: #2ECC71;
          border: 3px solid #FFFFFF;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
          box-shadow: 0 4px 12px rgba(46, 204, 113, 0.4);
          z-index: 10;
        }
        .marker.pulse {
          animation: pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes pulse-ring {
          0% { box-shadow: 0 0 0 0 rgba(46, 204, 113, 0.7); }
          70% { box-shadow: 0 0 0 15px rgba(46, 204, 113, 0); }
          100% { box-shadow: 0 0 0 0 rgba(46, 204, 113, 0); }
        }
        .json-preview {
          background-color: #1C1C1C;
          color: #F8F8F2;
          padding: 24px;
          border-radius: 24px;
          font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
          font-size: 14px;
          overflow-x: auto;
          line-height: 1.5;
        }

        /* Custom Dropdown for Mapper */
        .custom-select-container {
          position: relative;
          width: 100%;
          margin-bottom: 32px;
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
          display: none;
        }
        .custom-select-container.open .custom-select-dropdown {
          display: block;
        }
        .custom-select-option {
          padding: 16px 24px;
          font-size: 15px;
          font-weight: 500;
          color: #1C1C1C;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .custom-select-option:hover {
          background-color: #F9F9F9;
        }
        .custom-select-option.selected {
          background-color: #F0FDF4;
          color: #059669;
          font-weight: 600;
        }
      `}</style>

      <div className="mapper-container">
        <div className="mapper-hero">
          <h1>Interactive Mapper</h1>
          <p>Visually define PCB test points and sync the visual blueprint directly to the database.</p>
        </div>

        <div className="mapper-content">
          
          <div className="step-indicator">
            <div className={`step-bubble ${step === 1 ? 'active' : 'completed'}`}>
              {step > 1 && <CheckCircle2 size={16} />}
              1. Project Setup
            </div>
            <div className={`step-bubble ${step === 2 ? 'active' : step > 2 ? 'completed' : 'inactive'}`}>
              {step > 2 && <CheckCircle2 size={16} />}
              2. Interactive Mapping
            </div>
            <div className={`step-bubble ${step === 3 ? 'active' : 'inactive'}`}>
              3. Save Blueprint
            </div>
          </div>

          {/* STEP 1: SETUP */}
          {step === 1 && (
            <div className="bento-card" style={{ maxWidth: '700px', margin: '0 auto' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '24px', color: '#1C1C1C' }}>Select Project</h2>
              
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1C1C1C' }}>Target PCB Design</label>
              <div className={`custom-select-container ${isDropdownOpen ? 'open' : ''}`} ref={dropdownRef}>
                <div 
                  className="custom-select-trigger" 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <span>
                    {selectedDesignId 
                      ? designs.find(d => d.id === selectedDesignId)?.name || 'Select PCB Design...'
                      : 'Select PCB Design...'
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
                    Select PCB Design...
                  </div>
                  {designs.map(d => (
                    <div 
                      key={d.id} 
                      className={`custom-select-option ${selectedDesignId === d.id ? 'selected' : ''}`}
                      onClick={() => handleSelectDesign(d.id)}
                      style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid #F3F4F6' }}
                    >
                      {d.name}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '40px' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#1C1C1C' }}>Upload PCB Blueprint (Image)</label>
                <div {...getRootProps()} className="mapper-dropzone">
                  <input {...getInputProps()} />
                  {imageUrl ? (
                    <>
                      <CheckCircle2 size={40} color="#2ECC71" />
                      <div>
                        <span style={{ fontWeight: '700', color: '#1C1C1C', display: 'block', fontSize: '18px' }}>Image Loaded</span>
                        <span style={{ color: '#6B6B6B', fontSize: '14px' }}>{imageFile?.name}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <ImageIcon size={40} color="#9CA3AF" />
                      <div>
                        <span style={{ fontWeight: '700', color: '#1C1C1C', display: 'block', fontSize: '18px' }}>Drag & Drop Image Here</span>
                        <span style={{ color: '#6B6B6B', fontSize: '14px' }}>Supports PNG, JPG</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <button 
                className="mapper-btn-primary" 
                style={{ width: '100%' }}
                disabled={!selectedDesignId || !imageUrl}
                onClick={() => setStep(2)}
              >
                Begin Mapping <ArrowRight size={20} />
              </button>
            </div>
          )}


          {/* STEP 2: MAPPING */}
          {step === 2 && (
            <div className="map-workspace">
              {/* Left Pane: Image Visualizer */}
              <div className="visualizer-container">
                {imageUrl && (
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <img 
                      ref={imageRef}
                      src={imageUrl} 
                      alt="PCB Blueprint" 
                      onClick={handleImageClick}
                      onLoad={(e) => setNaturalSize({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
                    />
                    
                    {/* Render saved points */}
                    {naturalSize.w > 0 && testPoints.map(tp => {
                      const pctX = tp.pctX ?? ((tp.x_coord / naturalSize.w) * 100);
                      const pctY = tp.pctY ?? ((tp.y_coord / naturalSize.h) * 100);
                      
                      return (
                        <div 
                          key={tp.id} 
                          className="marker" 
                          style={{ left: `${pctX}%`, top: `${pctY}%` }}
                          title={tp.label}
                        />
                      );
                    })}

                    {/* Render active click point */}
                    {currentClick && (
                      <div 
                        className="marker pulse" 
                        style={{ left: `${currentClick.pctX}%`, top: `${currentClick.pctY}%`, backgroundColor: '#3B82F6', borderColor: '#FFFFFF' }}
                      />
                    )}
                  </div>
                )}
                <div style={{ position: 'absolute', bottom: '16px', left: '16px', backgroundColor: 'rgba(0,0,0,0.7)', color: 'white', padding: '8px 16px', borderRadius: '9999px', fontSize: '12px', fontWeight: '600' }}>
                  Click anywhere on the board to map a point
                </div>
              </div>

              {/* Right Pane: Controls */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div className="bento-card" style={{ padding: '32px' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: '700', margin: '0 0 24px 0' }}>Add Point</h3>
                  {currentClick ? (
                    <form onSubmit={handleAddPoint}>
                      <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', fontSize: '13px', color: '#6B6B6B', backgroundColor: '#F9F9F9', padding: '12px', borderRadius: '12px' }}>
                        <div><strong>X:</strong> {currentClick.x}px</div>
                        <div><strong>Y:</strong> {currentClick.y}px</div>
                      </div>
                      
                      <input 
                        id="tp-label-input"
                        className="mapper-input" 
                        placeholder="Test Point Label (e.g. TP_3V3)"
                        style={{ marginBottom: '16px', padding: '12px 20px' }}
                        value={tempLabel}
                        onChange={e => setTempLabel(e.target.value)}
                        autoComplete="off"
                      />
                      <input 
                        className="mapper-input" 
                        placeholder="Description (Optional)"
                        style={{ marginBottom: '24px', padding: '12px 20px' }}
                        value={tempDesc}
                        onChange={e => setTempDesc(e.target.value)}
                        autoComplete="off"
                      />
                      <button type="submit" className="mapper-btn-primary" style={{ width: '100%', padding: '12px' }} disabled={!tempLabel}>
                        Confirm Point
                      </button>
                    </form>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '40px 0', color: '#9CA3AF' }}>
                      <MapPin size={40} style={{ margin: '0 auto 16px auto', opacity: 0.5 }} />
                      <p>Click on the image to place a marker.</p>
                    </div>
                  )}
                </div>

                <div className="bento-card" style={{ padding: '32px', flex: 1, overflowY: 'auto', maxHeight: '400px' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: '700', margin: '0 0 24px 0', display: 'flex', justifyContent: 'space-between' }}>
                    Mapped Points
                    <span style={{ backgroundColor: '#2ECC71', color: 'white', padding: '2px 10px', borderRadius: '9999px', fontSize: '14px' }}>{testPoints.length}</span>
                  </h3>
                  
                  {testPoints.length === 0 ? (
                    <p style={{ color: '#6B6B6B', fontSize: '14px' }}>No points mapped yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {testPoints.map(tp => (
                        <div key={tp.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FAFAFA', padding: '16px', borderRadius: '16px', border: '1px solid #E5E7EB' }}>
                          <div>
                            <div style={{ fontWeight: '600', color: '#1C1C1C' }}>{tp.label}</div>
                            <div style={{ fontSize: '12px', color: '#6B6B6B', marginTop: '4px' }}>x:{tp.x_coord}, y:{tp.y_coord}</div>
                          </div>
                          <button onClick={() => removePoint(tp.id)} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '8px' }}>
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button 
                  className="mapper-btn-primary" 
                  onClick={() => setStep(3)}
                  disabled={testPoints.length === 0}
                >
                  Review & Save <ArrowRight size={20} />
                </button>
              </div>
            </div>
          )}


          {/* STEP 3: SAVE */}
          {step === 3 && (
            <div className="bento-card" style={{ maxWidth: '800px', margin: '0 auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                  <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1C1C1C', margin: '0 0 8px 0' }}>Save to Database</h2>
                  <p style={{ color: '#6B6B6B', margin: 0 }}>Sync {testPoints.length} mapped test points and the image to the selected PCB Profile.</p>
                </div>
                <button 
                  className="mapper-btn-primary" 
                  onClick={saveToDatabase}
                  disabled={isSaving}
                  style={{ backgroundColor: isSaving ? '#9CA3AF' : '#3B82F6' }}
                >
                  <Save size={20} /> {isSaving ? "Saving..." : "Save Blueprint"}
                </button>
              </div>
              
              {saveResult && (
                <div style={{ marginBottom: '24px', padding: '16px', borderRadius: '16px', backgroundColor: saveResult.startsWith('Success') ? '#ECFDF5' : '#FEF2F2', border: `1px solid ${saveResult.startsWith('Success') ? '#10B981' : '#EF4444'}`, color: saveResult.startsWith('Success') ? '#059669' : '#DC2626', fontWeight: '600' }}>
                  {saveResult}
                </div>
              )}

              <pre className="json-preview" style={{ maxHeight: '300px' }}>
                {generateJson()}
              </pre>

              <button 
                style={{ background: 'transparent', border: 'none', color: '#6B6B6B', cursor: 'pointer', fontWeight: '600', marginTop: '32px' }}
                onClick={() => setStep(2)}
              >
                ← Back to Mapping
              </button>
            </div>
          )}

        </div>
      </div>
    </>
  );
}
