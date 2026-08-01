import React, { useState, useEffect, useRef } from 'react';
import { MapPin, ChevronDown, CheckCircle2, Save } from 'lucide-react';

export default function VisualMapper({ designs }) {
    const [selectedDesignId, setSelectedDesignId] = useState('');
    const [selectedDesign, setSelectedDesign] = useState(null);
    const [refDesignators, setRefDesignators] = useState([]);
    const [selectedRefDesId, setSelectedRefDesId] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    
    const [status, setStatus] = useState({ type: '', message: '' });
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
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

    useEffect(() => {
        if (selectedDesignId) {
            const design = designs.find(d => d.id === selectedDesignId);
            setSelectedDesign(design);
            fetchRefDesignators(selectedDesignId);
        } else {
            setSelectedDesign(null);
            setRefDesignators([]);
            setSelectedRefDesId('');
        }
    }, [selectedDesignId, designs]);

    const fetchRefDesignators = async (pcbId) => {
        try {
            const token = JSON.parse(localStorage.getItem('pcb_auth_user'))?.token;
            const res = await fetch(`http://localhost:8080/api/v1/reference-designators?pcbDesignId=${pcbId}`, {
                headers: {
                    ...(token && { 'Authorization': `Bearer ${token}` })
                }
            });
            if (!res.ok) throw new Error('Failed to fetch reference designators');
            const data = await res.json();
            setRefDesignators(data);
        } catch (error) {
            setStatus({ type: 'danger', message: error.message });
        }
    };

    const handleImageClick = (e) => {
        if (!selectedRefDesId) {
            setStatus({ type: 'warning', message: 'Please select a Reference Designator from the list first.' });
            return;
        }

        if (!imageRef.current) return;
        const rect = e.target.getBoundingClientRect();
        const displayX = e.clientX - rect.left;
        const displayY = e.clientY - rect.top;
        
        const scaleX = imageRef.current.naturalWidth / rect.width;
        const scaleY = imageRef.current.naturalHeight / rect.height;
        const actualX = Math.round(displayX * scaleX);
        const actualY = Math.round(displayY * scaleY);

        setRefDesignators(prev => prev.map(rd => {
            if (rd.id === selectedRefDesId) {
                return { ...rd, locationX: actualX, locationY: actualY, isModified: true };
            }
            return rd;
        }));
        
        // Auto-select the next unmapped component to make mapping fast!
        setRefDesignators(prev => {
            const currentIdx = prev.findIndex(r => r.id === selectedRefDesId);
            // Search from current position forward for an unmapped one
            let nextUnmapped = prev.slice(currentIdx + 1).find(r => r.locationX === null);
            if (!nextUnmapped) {
                // Wrap around to the beginning
                nextUnmapped = prev.find(r => r.locationX === null);
            }
            
            if (nextUnmapped) {
                setSelectedRefDesId(nextUnmapped.id);
            } else {
                setSelectedRefDesId('');
            }
            return prev;
        });
    };

    const handleSaveAll = async () => {
        const modifiedRds = refDesignators.filter(rd => rd.isModified);
        if (modifiedRds.length === 0) {
            setStatus({ type: 'warning', message: 'No new coordinates to save.' });
            setTimeout(() => setStatus({ type: '', message: '' }), 2000);
            return;
        }

        setIsSaving(true);
        try {
            const token = JSON.parse(localStorage.getItem('pcb_auth_user'))?.token;
            
            await Promise.all(modifiedRds.map(rd => 
                fetch(`http://localhost:8080/api/v1/reference-designators/${rd.id}/coordinates`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token && { 'Authorization': `Bearer ${token}` })
                    },
                    body: JSON.stringify({ locationX: rd.locationX, locationY: rd.locationY })
                }).then(res => {
                    if (!res.ok) throw new Error(`Failed to save ${rd.refDes}`);
                    return res;
                })
            ));

            setStatus({ type: 'success', message: `Successfully saved ${modifiedRds.length} locations!` });
            
            // Clear modified flags
            setRefDesignators(prev => prev.map(rd => ({ ...rd, isModified: false })));
            setTimeout(() => setStatus({ type: '', message: '' }), 3000);
            
        } catch (error) {
            setStatus({ type: 'danger', message: error.message });
        } finally {
            setIsSaving(false);
        }
    };

    const getImageUrl = (path) => {
        if (!path) return null;
        return `http://localhost:8080${path}`;
    };

    const handleSelectDesign = (id) => {
        setSelectedDesignId(id);
        setIsDropdownOpen(false);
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
                .mapper-list-item {
                    padding: 16px;
                    border-radius: 16px;
                    margin-bottom: 8px;
                    border: 1px solid transparent;
                    cursor: pointer;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    transition: all 0.2s;
                    background-color: #F9FAFB;
                }
                .mapper-list-item:hover {
                    background-color: #F3F4F6;
                }
                .mapper-list-item.active {
                    background-color: #ECFDF5;
                    border-color: #2ECC71;
                }
                .mapper-image-container {
                    background-color: #F8F9FA;
                    border: 2px dashed #E5E7EB;
                    border-radius: 32px;
                    min-height: 600px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    overflow: hidden;
                }
            `}</style>

            <div className="mapper-container">
                <div className="mapper-hero">
                    <h1>Visual Component Mapper</h1>
                    <p>Map your physical PCB layout by connecting Reference Designators from your BOM to coordinates on the image.</p>
                </div>

                <div className="mapper-content">
                    {status.message && (
                        <div style={{ 
                            padding: '16px', 
                            marginBottom: '32px', 
                            borderRadius: '16px', 
                            backgroundColor: status.type === 'success' ? '#D1FAE5' : (status.type === 'warning' ? '#FEF3C7' : '#FEE2E2'),
                            color: status.type === 'success' ? '#065F46' : (status.type === 'warning' ? '#92400E' : '#991B1B'),
                            fontWeight: '600',
                            textAlign: 'center'
                        }}>
                            {status.message}
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '48px' }}>
                        {/* LEFT COLUMN */}
                        <div>
                            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px', color: '#1C1C1C' }}>1. Select Blueprint</h3>
                            
                            <div className={`custom-select-container ${isDropdownOpen ? 'open' : ''}`} ref={dropdownRef}>
                                <div className="custom-select-trigger" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                                    <span>
                                        {selectedDesignId 
                                            ? designs.find(d => d.id === selectedDesignId)?.name || 'Select PCB Blueprint...' 
                                            : 'Select PCB Blueprint...'}
                                    </span>
                                    <ChevronDown size={20} color="#9CA3AF" style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                                </div>
                                <div className="custom-select-dropdown">
                                    {designs.map(d => (
                                        <div 
                                            key={d.id} 
                                            className={`custom-select-option ${selectedDesignId === d.id ? 'selected' : ''}`}
                                            onClick={() => handleSelectDesign(d.id)}
                                        >
                                            {d.name}
                                        </div>
                                    ))}
                                    {designs.length === 0 && (
                                        <div className="custom-select-option" style={{ pointerEvents: 'none', fontStyle: 'italic' }}>
                                            No Blueprints Available
                                        </div>
                                    )}
                                </div>
                            </div>

                            {selectedDesignId && (
                                <div style={{ marginTop: '40px' }}>
                                    <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px', color: '#1C1C1C' }}>2. Select Component</h3>
                                    <p style={{ fontSize: '14px', color: '#6B6B6B', marginBottom: '24px' }}>Click a component below, then click its location on the image.</p>
                                    
                                    <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '8px', marginBottom: '24px' }}>
                                        {refDesignators.length === 0 ? (
                                            <div style={{ padding: '32px', textAlign: 'center', color: '#6B7280', backgroundColor: '#F9FAFB', borderRadius: '16px' }}>
                                                No Reference Designators found. Please upload a BOM first.
                                            </div>
                                        ) : (
                                            refDesignators.map(rd => (
                                                <div 
                                                    key={rd.id} 
                                                    className={`mapper-list-item ${selectedRefDesId === rd.id ? 'active' : ''}`}
                                                    onClick={() => setSelectedRefDesId(rd.id)}
                                                    style={{ border: rd.isModified ? '1px solid #10B981' : '1px solid transparent' }}
                                                >
                                                    <div>
                                                        <div style={{ fontWeight: '700', fontSize: '16px', color: selectedRefDesId === rd.id ? '#059669' : '#111827' }}>
                                                            {rd.refDes}
                                                            {rd.isModified && <span style={{ marginLeft: '8px', fontSize: '11px', backgroundColor: '#D1FAE5', color: '#065F46', padding: '2px 6px', borderRadius: '4px' }}>Unsaved</span>}
                                                        </div>
                                                        <div style={{ fontSize: '13px', color: selectedRefDesId === rd.id ? '#10B981' : '#6B7280', marginTop: '2px' }}>
                                                            {rd.componentName} ({rd.partNumber})
                                                        </div>
                                                    </div>
                                                    {rd.locationX !== null && rd.locationY !== null && (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#059669', fontSize: '13px', fontWeight: '600' }}>
                                                            <CheckCircle2 size={16} /> Mapped
                                                        </div>
                                                    )}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                    
                                    {refDesignators.length > 0 && (
                                        <button 
                                            onClick={handleSaveAll}
                                            disabled={isSaving || refDesignators.filter(r => r.isModified).length === 0}
                                            style={{
                                                width: '100%',
                                                padding: '16px',
                                                backgroundColor: refDesignators.filter(r => r.isModified).length > 0 ? '#2ECC71' : '#F3F4F6',
                                                color: refDesignators.filter(r => r.isModified).length > 0 ? '#FFFFFF' : '#9CA3AF',
                                                border: 'none',
                                                borderRadius: '16px',
                                                fontSize: '16px',
                                                fontWeight: '600',
                                                cursor: refDesignators.filter(r => r.isModified).length > 0 ? 'pointer' : 'not-allowed',
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                gap: '8px',
                                                transition: 'all 0.2s',
                                                boxShadow: refDesignators.filter(r => r.isModified).length > 0 ? '0 8px 20px rgba(46, 204, 113, 0.2)' : 'none'
                                            }}
                                        >
                                            <Save size={20} />
                                            {isSaving ? 'Saving...' : `Save ${refDesignators.filter(r => r.isModified).length} Locations`}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* RIGHT COLUMN */}
                        <div>
                            <div className="mapper-image-container">
                                {!selectedDesign ? (
                                    <div style={{ color: '#9CA3AF', fontSize: '16px', fontWeight: '500' }}>Select a PCB Blueprint to view image</div>
                                ) : !selectedDesign.imagePath ? (
                                    <div style={{ color: '#9CA3AF', fontSize: '16px', fontWeight: '500', textAlign: 'center', padding: '0 40px' }}>
                                        No image uploaded for this Blueprint. <br />Upload one in the Knowledge Base.
                                    </div>
                                ) : (
                                    <div style={{ padding: '24px', display: 'inline-block', textAlign: 'center' }}>
                                        <div style={{ position: 'relative', display: 'inline-block', cursor: selectedRefDesId ? 'crosshair' : 'default' }}>
                                            <img 
                                                ref={imageRef}
                                                src={getImageUrl(selectedDesign.imagePath)} 
                                                alt="PCB" 
                                                onClick={handleImageClick}
                                                style={{ maxWidth: '100%', maxHeight: '700px', objectFit: 'contain', display: 'block', borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}
                                            />
                                            
                                            {refDesignators.map(rd => {
                                                if (rd.locationX === null || rd.locationY === null) return null;
                                                if (!imageRef.current) return null;
                                                
                                                const isSelected = selectedRefDesId === rd.id;
                                                const pctX = (rd.locationX / imageRef.current.naturalWidth) * 100;
                                                const pctY = (rd.locationY / imageRef.current.naturalHeight) * 100;

                                                return (
                                                    <div 
                                                        key={rd.id}
                                                        style={{ 
                                                            position: 'absolute', 
                                                            left: `${pctX}%`, 
                                                            top: `${pctY}%`, 
                                                            transform: 'translate(-50%, -50%)', 
                                                            pointerEvents: 'none', 
                                                            zIndex: isSelected ? 20 : 10,
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            alignItems: 'center',
                                                            opacity: isSelected ? 1 : 0.6
                                                        }}
                                                    >
                                                        {isSelected ? (
                                                            <>
                                                                <MapPin color="#2ECC71" fill="#FFFFFF" size={32} style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))' }} />
                                                                <div style={{ backgroundColor: '#1C1C1C', color: '#FFF', padding: '4px 8px', borderRadius: '8px', fontSize: '14px', fontWeight: '700', marginTop: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.2)', whiteSpace: 'nowrap' }}>
                                                                    {rd.refDes}
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <div style={{ width: '12px', height: '12px', backgroundColor: rd.isModified ? '#10B981' : '#9CA3AF', borderRadius: '50%', border: '2px solid #FFFFFF', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
