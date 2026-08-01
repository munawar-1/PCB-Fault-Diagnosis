import React, { useState, useEffect, useRef } from 'react';
import { MapPin, ChevronDown, CheckCircle2, Save, UploadCloud } from 'lucide-react';

export default function VisualMapper({ designs }) {
    const [selectedDesignId, setSelectedDesignId] = useState('');
    const [selectedDesign, setSelectedDesign] = useState(null);
    const [refDesignators, setRefDesignators] = useState([]);
    const [selectedRefDesId, setSelectedRefDesId] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    
    // Auto-Calibration States
    const [calibrationMode, setCalibrationMode] = useState(false);
    const [ppData, setPpData] = useState(null); 
    const [calStep, setCalStep] = useState(0); 
    const [calPoint1, setCalPoint1] = useState({ refDes: '', x: null, y: null });
    const [calPoint2, setCalPoint2] = useState({ refDes: '', x: null, y: null });

    const [status, setStatus] = useState({ type: '', message: '' });
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
    const imageRef = useRef(null);
    const dropdownRef = useRef(null);
    const fileInputRef = useRef(null);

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
        if (!imageRef.current) return;
        const rect = e.target.getBoundingClientRect();
        const displayX = e.clientX - rect.left;
        const displayY = e.clientY - rect.top;
        
        const scaleX = imageRef.current.naturalWidth / rect.width;
        const scaleY = imageRef.current.naturalHeight / rect.height;
        const actualX = Math.round(displayX * scaleX);
        const actualY = Math.round(displayY * scaleY);

        if (calibrationMode) {
            if (!ppData) {
                setStatus({ type: 'warning', message: 'Please upload the Pick & Place file first before clicking the image.' });
                return;
            }
            if (calStep === 1) {
                if (!calPoint1.refDes) {
                    setStatus({ type: 'warning', message: 'Select RefDes for Point 1 first!' });
                    return;
                }
                setCalPoint1({ ...calPoint1, x: actualX, y: actualY });
                setCalStep(2);
                setStatus({ type: 'success', message: 'Point 1 recorded. Now select RefDes for Point 2 and click its location.' });
                return;
            }
            if (calStep === 2) {
                if (!calPoint2.refDes) {
                    setStatus({ type: 'warning', message: 'Select RefDes for Point 2 first!' });
                    return;
                }
                setCalPoint2({ ...calPoint2, x: actualX, y: actualY });
                setCalStep(3);
                setStatus({ type: 'success', message: 'Points recorded! Ready to run Auto-Calibrate.' });
                return;
            }
            return;
        }

        if (!selectedRefDesId) {
            setStatus({ type: 'warning', message: 'Please select a Reference Designator from the list first.' });
            return;
        }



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

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target.result;
            const lines = text.split(String.fromCharCode(10));
            const data = {};
            
            lines.forEach(line => {
                if (!line.trim()) return;
                const cleanLine = line.replace(/"/g, ''); 
                
                // Standard Altium: Designator ... Layer Footprint X Y
                let match = cleanLine.trim().match(/^([A-Za-z0-9\-_]+)[\s,]+(?:.*?)[\s,]+(?:TopLayer|BottomLayer|Top|Bottom|1|2|Layer1|Layer2|L1|L2)[\s,]+(?:[^,\s]+)[\s,]+([\d\.\-]+)[\s,]+([\d\.\-]+)/i);
                
                // Fallback 1: missing footprint column
                if (!match) {
                    match = cleanLine.trim().match(/^([A-Za-z0-9\-_]+)[\s,]+(?:.*?)[\s,]+(?:TopLayer|BottomLayer|Top|Bottom|1|2|Layer1|Layer2|L1|L2)[\s,]+([\d\.\-]+)[\s,]+([\d\.\-]+)/i);
                }
                
                // Fallback 2: Simple 3-column CSV (Designator, X, Y)
                if (!match) {
                    match = cleanLine.trim().match(/^([A-Za-z0-9\-_]+)[\s,]+([\d\.\-]+)[\s,]+([\d\.\-]+)/i);
                }

                if (match) {
                    data[match[1]] = { x: parseFloat(match[2]), y: parseFloat(match[3]) };
                } else if (cleanLine.length > 10 && !cleanLine.includes('Designator') && !cleanLine.includes('===')) {
                    console.log("VisualMapper could not parse P&P line:", cleanLine);
                }
            });
            
            if (Object.keys(data).length > 0) {
                setPpData(data);
                setCalStep(1);
                setStatus({ type: 'success', message: `Parsed ${Object.keys(data).length} components from Pick & Place file!` });
            } else {
                setStatus({ type: 'danger', message: 'Could not parse coordinates. Ensure it is an Altium P&P text file or CSV.' });
            }
        };
        reader.readAsText(file);
    };

    const runAutoCalibration = () => {
        if (calPoint1.x === null || calPoint2.x === null) return;
        
        const phys1 = ppData[calPoint1.refDes];
        const phys2 = ppData[calPoint2.refDes];
        
        if (!phys1 || !phys2) {
            setStatus({ type: 'danger', message: 'Invalid reference designators selected.' });
            return;
        }

        const dxPhysical = phys2.x - phys1.x;
        const dyPhysical = phys2.y - phys1.y;
        
        if (Math.abs(dxPhysical) < 0.1 || Math.abs(dyPhysical) < 0.1) {
            setStatus({ type: 'danger', message: 'Calibration points are too close together! Choose components far apart.' });
            return;
        }

        const scaleX = (calPoint2.x - calPoint1.x) / dxPhysical;
        const scaleY = (calPoint2.y - calPoint1.y) / dyPhysical;
        
        const offsetX = calPoint1.x - (phys1.x * scaleX);
        const offsetY = calPoint1.y - (phys1.y * scaleY);

        let mappedCount = 0;
        setRefDesignators(prev => prev.map(rd => {
            const phys = ppData[rd.refDes];
            // Only update if unmapped, or if we want to overwrite everything, let's only do unmapped for safety, 
            // actually let's map EVERYTHING that is found in the P&P to perfectly align it.
            if (phys) {
                mappedCount++;
                const newX = Math.round((phys.x * scaleX) + offsetX);
                const newY = Math.round((phys.y * scaleY) + offsetY);
                return { ...rd, locationX: newX, locationY: newY, isModified: true };
            }
            return rd;
        }));

        setStatus({ type: 'success', message: `Auto-calibration applied! Mapped ${mappedCount} components perfectly.` });
        setCalibrationMode(false);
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

                            {selectedDesignId && !calibrationMode && (
                                <div style={{ marginTop: '40px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                        <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#1C1C1C', margin: 0 }}>2. Select Component</h3>
                                        <button 
                                            onClick={() => setCalibrationMode(true)}
                                            style={{ backgroundColor: 'var(--bg-alt)', color: 'var(--text-inverse)', border: '2px solid transparent', padding: '10px 20px', borderRadius: '9999px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
                                            onMouseOver={(e) => { e.target.style.transform = 'translateY(-2px)'; e.target.style.borderColor = 'var(--accent-green)'; e.target.style.boxShadow = '0 6px 15px rgba(16,185,129,0.3)'; }}
                                            onMouseOut={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.borderColor = 'transparent'; e.target.style.boxShadow = '0 4px 10px rgba(0,0,0,0.1)'; }}
                                        >
                                            ✨ Try Auto-Calibration
                                        </button>
                                    </div>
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

                            {selectedDesignId && calibrationMode && (
                                <div style={{ 
                                    marginTop: '40px', 
                                    background: '#FFFFFF',
                                    padding: '32px', 
                                    borderRadius: '24px', 
                                    border: '1px solid #E5E7EB',
                                    boxShadow: '0 20px 40px rgba(0,0,0,0.05)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
                                        <h3 style={{ 
                                            fontSize: '22px', 
                                            fontWeight: '800', 
                                            color: '#1C1C1C',
                                            margin: 0,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px'
                                        }}>
                                            ✨ Auto-Calibration
                                        </h3>
                                        <button 
                                            onClick={() => setCalibrationMode(false)}
                                            style={{ backgroundColor: '#F9FAFB', color: '#6B7280', border: '1px solid #E5E7EB', padding: '8px 16px', borderRadius: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }}
                                            onMouseOver={(e) => { e.target.style.backgroundColor = '#E5E7EB'; e.target.style.color = '#1C1C1C'; }}
                                            onMouseOut={(e) => { e.target.style.backgroundColor = '#F9FAFB'; e.target.style.color = '#6B7280'; }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                    
                                    {!ppData && (
                                        <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                            <div style={{ width: '64px', height: '64px', margin: '0 auto 16px auto', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <UploadCloud size={32} color="#1C1C1C" />
                                            </div>
                                            <p style={{ fontSize: '15px', color: '#6B7280', marginBottom: '24px', lineHeight: '1.5' }}>Upload your Altium Pick & Place `.csv` file to magically map all components at once.</p>
                                            <input 
                                                type="file" 
                                                accept=".txt,.csv"
                                                ref={fileInputRef}
                                                onChange={handleFileUpload}
                                                style={{ display: 'none' }}
                                            />
                                            <button 
                                                onClick={() => fileInputRef.current?.click()}
                                                style={{ width: '100%', padding: '16px', background: '#1C1C1C', color: '#FFFFFF', borderRadius: '14px', border: 'none', fontWeight: '700', fontSize: '16px', cursor: 'pointer', transition: 'all 0.2s' }}
                                                onMouseOver={(e) => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)'; }}
                                                onMouseOut={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = 'none'; }}
                                            >
                                                Upload P&P File
                                            </button>
                                        </div>
                                    )}

                                    {ppData && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                            <div style={{ 
                                                padding: '24px', 
                                                background: calStep === 1 ? '#F9FAFB' : '#FFFFFF', 
                                                border: calStep === 1 ? '2px solid #1C1C1C' : '1px solid #E5E7EB', 
                                                borderRadius: '16px',
                                                transition: 'all 0.3s'
                                            }}>
                                                <h4 style={{ margin: '0 0 12px 0', color: calStep === 1 ? '#1C1C1C' : '#6B7280', fontSize: '15px', fontWeight: '700' }}>Step 1: Anchor Point 1</h4>
                                                <div style={{ position: 'relative' }}>
                                                    <select 
                                                        value={calPoint1.refDes} 
                                                        onChange={e => setCalPoint1({ ...calPoint1, refDes: e.target.value })}
                                                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', color: '#1C1C1C', fontSize: '15px', fontWeight: '500', outline: 'none', cursor: 'pointer', appearance: 'none' }}
                                                        disabled={calStep !== 1}
                                                    >
                                                        <option value="">Select a component...</option>
                                                        {Object.keys(ppData).map(k => <option key={k} value={k}>{k}</option>)}
                                                    </select>
                                                    <div style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#6B7280' }}>▼</div>
                                                </div>
                                                {calStep === 1 && <div style={{ fontSize: '13px', color: '#1C1C1C', marginTop: '12px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#1C1C1C', animation: 'pulse 2s infinite' }}></div>Now click this component on the image</div>}
                                                {calPoint1.x && <div style={{ fontSize: '13px', color: '#059669', fontWeight: '600', marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>✓ Mapped at ({calPoint1.x}, {calPoint1.y})</div>}
                                            </div>

                                            <div style={{ 
                                                padding: '24px', 
                                                background: calStep === 2 ? '#F9FAFB' : '#FFFFFF', 
                                                border: calStep === 2 ? '2px solid #1C1C1C' : '1px solid #E5E7EB', 
                                                borderRadius: '16px',
                                                transition: 'all 0.3s',
                                                opacity: calStep < 2 ? 0.6 : 1
                                            }}>
                                                <h4 style={{ margin: '0 0 12px 0', color: calStep === 2 ? '#1C1C1C' : '#6B7280', fontSize: '15px', fontWeight: '700' }}>Step 2: Anchor Point 2 (Far from Point 1)</h4>
                                                <div style={{ position: 'relative' }}>
                                                    <select 
                                                        value={calPoint2.refDes} 
                                                        onChange={e => setCalPoint2({ ...calPoint2, refDes: e.target.value })}
                                                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', color: '#1C1C1C', fontSize: '15px', fontWeight: '500', outline: 'none', cursor: 'pointer', appearance: 'none' }}
                                                        disabled={calStep !== 2}
                                                    >
                                                        <option value="">Select a component...</option>
                                                        {Object.keys(ppData).map(k => <option key={k} value={k}>{k}</option>)}
                                                    </select>
                                                    <div style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#6B7280' }}>▼</div>
                                                </div>
                                                {calStep === 2 && <div style={{ fontSize: '13px', color: '#1C1C1C', marginTop: '12px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#1C1C1C', animation: 'pulse 2s infinite' }}></div>Now click this component on the image</div>}
                                                {calPoint2.x && <div style={{ fontSize: '13px', color: '#059669', fontWeight: '600', marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>✓ Mapped at ({calPoint2.x}, {calPoint2.y})</div>}
                                            </div>

                                            {calStep === 3 && (
                                                <button 
                                                    onClick={runAutoCalibration}
                                                    style={{ 
                                                        width: '100%', 
                                                        padding: '18px', 
                                                        background: '#1C1C1C', 
                                                        color: '#FFFFFF', 
                                                        borderRadius: '14px', 
                                                        border: 'none', 
                                                        fontWeight: '800', 
                                                        fontSize: '16px',
                                                        cursor: 'pointer', 
                                                        transition: 'all 0.3s ease',
                                                        marginTop: '8px'
                                                    }}
                                                    onMouseOver={(e) => { 
                                                        e.target.style.transform = 'translateY(-2px)'; 
                                                        e.target.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)'; 
                                                    }}
                                                    onMouseOut={(e) => { 
                                                        e.target.style.transform = 'translateY(0)'; 
                                                        e.target.style.boxShadow = 'none'; 
                                                    }}
                                                >
                                                    🚀 Run Auto-Calibration
                                                </button>
                                            )}
                                        </div>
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
