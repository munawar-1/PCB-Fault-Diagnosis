import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Loader2, ArrowRight, ArrowLeft, CheckCircle2, AlertTriangle, ShieldCheck, Download, FileText } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';

export default function MasterReport() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Inject light theme global overrides for this page
  useEffect(() => {
    document.body.style.backgroundColor = '#F4EBE1';
    return () => { document.body.style.backgroundColor = ''; };
  }, []);
  const jobId = searchParams.get('jobId');
  const batchNum = searchParams.get('batchNum');
  const pcbDesignId = searchParams.get('pcbDesignId');

  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL'); // 'ALL', 'FAULTY', 'FIXED', 'NO_FAULT'

  const fetchReportData = useCallback((showLoader = false) => {
    if (!jobId) {
      setError('No Job ID provided.');
      setLoading(false);
      return;
    }

    if (showLoader) setLoading(true);

    fetchWithAuth(`http://localhost:8080/api/v1/ai/batch/jobs/${jobId}`)
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to load master report. Job may have expired.');
        }
        return res.json();
      })
      .then(data => {
        setBoards(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, [jobId]);

  useEffect(() => {
    fetchReportData(true);

    // 1. Refetch when window regains focus (switching back from detail page)
    const handleFocus = () => fetchReportData(false);
    window.addEventListener('focus', handleFocus);

    // 2. Refetch when repair broadcast message is received
    let channel;
    try {
      channel = new BroadcastChannel('pcb_repair_channel');
      channel.onmessage = (event) => {
        if (event.data?.type === 'BOARD_REPAIRED') {
          fetchReportData(false);
        }
      };
    } catch (e) { }

    // 3. Fallback background polling every 3 seconds
    const interval = setInterval(() => {
      fetchReportData(false);
    }, 3000);

    return () => {
      window.removeEventListener('focus', handleFocus);
      if (channel) channel.close();
      clearInterval(interval);
    };
  }, [fetchReportData]);

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <Loader2 className="animate-spin" size={48} color="#1C1C1C" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="action-bar">
          <h1 style={{ color: '#1C1C1C' }}>Master Diagnostic Report</h1>
        </div>
        <div className="minimal-section" style={{ color: '#DC2626', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', padding: '24px', borderRadius: '16px' }}>
          {error}
        </div>
      </div>
    );
  }

  const faultyBoards = boards.filter(b => b.status === 'FAULTY' || (b.isFaulty && b.status !== 'FIXED'));
  const fixedBoards = boards.filter(b => b.status === 'FIXED');
  const noFaultBoards = boards.filter(b => b.status === 'NO_FAULT' || (!b.isFaulty && b.status !== 'FIXED'));

  const filteredBoards = boards.filter(b => {
    const status = b.status || (b.isFaulty ? 'FAULTY' : 'NO_FAULT');
    if (activeFilter === 'FAULTY') return status === 'FAULTY';
    if (activeFilter === 'FIXED') return status === 'FIXED';
    if (activeFilter === 'NO_FAULT') return status === 'NO_FAULT';
    return true;
  });

  const handleDownloadCSV = () => {
    const headers = ['Board_ID', 'Status', 'Is_Faulty', 'Error_Count'];
    const rows = boards.map(b => [
      b.boardId,
      b.status || (b.isFaulty ? 'FAULTY' : 'NO_FAULT'),
      b.isFaulty,
      b.errors ? b.errors.length : 0
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Master_Report_${jobId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="page-container" style={{ color: '#1C1C1C' }}>
      {/* Back Button */}
      <div style={{ marginBottom: '32px' }}>
        <Link 
          to="/" 
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#6B7280', textDecoration: 'none', fontSize: '15px', fontWeight: '600', transition: 'color 0.2s' }}
          onMouseOver={e => e.currentTarget.style.color = '#1C1C1C'}
          onMouseOut={e => e.currentTarget.style.color = '#6B7280'}
        >
          <ArrowLeft size={18} /> Back to Diagnostics Hub
        </Link>
      </div>

      {/* Header with Stats */}
      <div className="action-bar" style={{ flexWrap: 'wrap', gap: '24px', borderBottomColor: '#E5E7EB', paddingBottom: '40px' }}>
        <div>
          <h1 style={{ 
            margin: 0, 
            color: '#1C1C1C',
            fontWeight: '800',
            fontSize: '40px',
            letterSpacing: '-0.02em'
          }}>
            Master Diagnostic Report
          </h1>
          <div style={{ color: '#6B7280', marginTop: '12px', fontSize: '15px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <span>
              Job Ref: <strong style={{color: '#1C1C1C'}}>{jobId ? jobId.slice(0, 8) : ''}</strong>
            </span>
            {batchNum && (
              <span>
                • Batch: <strong style={{color: '#1C1C1C'}}>{batchNum}</strong>
              </span>
            )}
            {pcbDesignId && (
              <span>
                • Design: <strong style={{color: '#1C1C1C'}}>{pcbDesignId}</strong>
              </span>
            )}
          </div>
          <div className="no-print" style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button 
              onClick={handleDownloadCSV} 
              className="pill-button" 
              style={{ backgroundColor: '#FFFFFF', color: '#1C1C1C', border: '1px solid #E5E7EB', padding: '8px 16px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', borderRadius: '9999px' }}
              onMouseOver={e => { e.currentTarget.style.backgroundColor = '#F9FAFB'; e.currentTarget.style.borderColor = '#D1D5DB'; }}
              onMouseOut={e => { e.currentTarget.style.backgroundColor = '#FFFFFF'; e.currentTarget.style.borderColor = '#E5E7EB'; }}
            >
              <Download size={16} /> Export CSV
            </button>
            <button 
              onClick={() => window.print()} 
              className="pill-button" 
              style={{ backgroundColor: '#FFFFFF', color: '#1C1C1C', border: '1px solid #E5E7EB', padding: '8px 16px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', borderRadius: '9999px' }}
              onMouseOver={e => { e.currentTarget.style.backgroundColor = '#F9FAFB'; e.currentTarget.style.borderColor = '#D1D5DB'; }}
              onMouseOut={e => { e.currentTarget.style.backgroundColor = '#FFFFFF'; e.currentTarget.style.borderColor = '#E5E7EB'; }}
            >
              <FileText size={16} /> Print PDF
            </button>
          </div>
        </div>
        
        {/* 3 Categories Stats */}
        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#F87171' }}>{faultyBoards.length}</div>
            <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6B7280', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
              <AlertTriangle size={14} color="#F87171" /> Faulty
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#818CF8' }}>{fixedBoards.length}</div>
            <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6B7280', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
              <CheckCircle2 size={14} color="#818CF8" /> Fixed
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#34D399' }}>{noFaultBoards.length}</div>
            <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6B7280', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
              <ShieldCheck size={14} color="#34D399" /> No Fault
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveFilter('ALL')}
          style={{ padding: '8px 24px', borderRadius: '9999px', fontSize: '14px', fontWeight: '600', backgroundColor: activeFilter === 'ALL' ? '#1C1C1C' : '#FFFFFF', color: activeFilter === 'ALL' ? '#FFFFFF' : '#1C1C1C', border: '1px solid', borderColor: activeFilter === 'ALL' ? '#1C1C1C' : '#E5E7EB', cursor: 'pointer', transition: 'all 0.2s' }}
        >
          All ({boards.length})
        </button>
        <button
          onClick={() => setActiveFilter('FAULTY')}
          style={{ padding: '8px 24px', borderRadius: '9999px', fontSize: '14px', fontWeight: '600', backgroundColor: activeFilter === 'FAULTY' ? '#FEF2F2' : '#FFFFFF', color: activeFilter === 'FAULTY' ? '#DC2626' : '#6B7280', border: '1px solid', borderColor: activeFilter === 'FAULTY' ? '#FECACA' : '#E5E7EB', cursor: 'pointer', transition: 'all 0.2s' }}
        >
          Faulty ({faultyBoards.length})
        </button>
        <button
          onClick={() => setActiveFilter('FIXED')}
          style={{ padding: '8px 24px', borderRadius: '9999px', fontSize: '14px', fontWeight: '600', backgroundColor: activeFilter === 'EEF2FF' ? '#EEF2FF' : '#FFFFFF', color: activeFilter === 'FIXED' ? '#4F46E5' : '#6B7280', border: '1px solid', borderColor: activeFilter === 'FIXED' ? '#C7D2FE' : '#E5E7EB', cursor: 'pointer', transition: 'all 0.2s' }}
        >
          Fixed ({fixedBoards.length})
        </button>
        <button
          onClick={() => setActiveFilter('NO_FAULT')}
          style={{ padding: '8px 24px', borderRadius: '9999px', fontSize: '14px', fontWeight: '600', backgroundColor: activeFilter === 'NO_FAULT' ? '#ECFDF5' : '#FFFFFF', color: activeFilter === 'NO_FAULT' ? '#059669' : '#6B7280', border: '1px solid', borderColor: activeFilter === 'NO_FAULT' ? '#A7F3D0' : '#E5E7EB', cursor: 'pointer', transition: 'all 0.2s' }}
        >
          No Fault ({noFaultBoards.length})
        </button>
      </div>

      {/* PCB Grid */}
      <div className="minimal-section" style={{ backgroundColor: 'transparent', border: 'none', padding: '0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {filteredBoards.map((board, i) => {
            const status = board.status || (board.isFaulty ? 'FAULTY' : 'NO_FAULT');
            const isFaulty = status === 'FAULTY';
            const isFixed = status === 'FIXED';

            let bgColor = '#FFFFFF';
            let borderColor = '#E5E7EB';
            let badgeBg = '#10B981';
            let badgeText = 'NO FAULT';
            let glowColor = 'rgba(16, 185, 129, 0.15)';

            if (isFaulty) {
              bgColor = '#FEF2F2';
              borderColor = '#FECACA';
              badgeBg = '#EF4444';
              badgeText = 'FAULTY';
              glowColor = 'rgba(239, 68, 68, 0.15)';
            } else if (isFixed) {
              bgColor = '#EEF2FF';
              borderColor = '#C7D2FE';
              badgeBg = '#6366F1';
              badgeText = 'FIXED';
              glowColor = 'rgba(99, 102, 241, 0.15)';
            }

            return (
              <Link 
                key={i}
                to={`/reports/detail?jobId=${jobId}&boardId=${board.boardId}${batchNum ? `&batchNum=${batchNum}` : ''}${pcbDesignId ? `&pcbDesignId=${pcbDesignId}` : ''}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  textDecoration: 'none',
                  color: 'inherit',
                  padding: '24px',
                  borderRadius: '20px',
                  border: `1px solid ${borderColor}`,
                  backgroundColor: bgColor,
                  boxShadow: '0 4px 10px rgba(0,0,0,0.02)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative'
                }}
                onMouseOver={e => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = `0 12px 24px ${glowColor}`;
                }}
                onMouseOut={e => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.02)';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '700' }}>Board ID</div>
                    <div style={{ fontSize: '20px', fontWeight: '800', color: '#1C1C1C', marginTop: '4px', letterSpacing: '-0.01em' }}>{board.boardId}</div>
                  </div>
                  <div style={{ padding: '6px 12px', backgroundColor: badgeBg, color: '#FFF', borderRadius: '9999px', fontSize: '11px', fontWeight: '800', letterSpacing: '0.05em' }}>
                    {badgeText}
                  </div>
                </div>
                
                <div style={{ flexGrow: 1 }} />
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
                  <span style={{ fontSize: '13px', color: '#6B7280', fontWeight: '500' }}>
                    {board.errors?.length || 0} Issue{(board.errors?.length || 0) !== 1 ? 's' : ''}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', fontSize: '13px', fontWeight: '700', color: badgeBg }}>
                    View Details <ArrowRight size={14} style={{ marginLeft: '4px' }} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
