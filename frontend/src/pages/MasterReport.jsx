import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Loader2, ArrowRight, ArrowLeft, CheckCircle2, AlertTriangle, ShieldCheck, Download, FileText } from 'lucide-react';
import { fetchWithAuth } from '../utils/api';

export default function MasterReport() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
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
    } catch (e) {}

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
        <Loader2 className="animate-spin" size={48} color="var(--text-primary)" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="action-bar">
          <h1>Master Diagnostic Report</h1>
        </div>
        <div className="minimal-section" style={{ color: '#f87171', backgroundColor: 'rgba(127, 29, 29, 0.2)', border: '1px solid #7f1d1d', padding: '24px', borderRadius: '12px' }}>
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
    <div className="page-container">
      {/* Back Button */}
      <div style={{ marginBottom: '24px' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '14px', fontWeight: '600' }}>
          <ArrowLeft size={18} /> Back to Diagnostics Hub
        </Link>
      </div>

      {/* Header with Stats */}
      <div className="action-bar" style={{ flexWrap: 'wrap', gap: '24px' }}>
        <div>
          <h1 style={{ margin: 0 }}>Master Diagnostic Report {batchNum ? `#${batchNum}` : ''}</h1>
          <div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Ref: {jobId ? jobId.slice(0, 8) : ''}</div>
          <div className="no-print" style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
            <button onClick={handleDownloadCSV} className="pill-button btn-secondary" style={{ padding: '6px 12px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Download size={14} /> Export CSV
            </button>
            <button onClick={() => window.print()} className="pill-button btn-secondary" style={{ padding: '6px 12px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FileText size={14} /> Print PDF
            </button>
          </div>
        </div>
        
        {/* 3 Categories Stats */}
        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#f87171' }}>{faultyBoards.length}</div>
            <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <AlertTriangle size={14} color="#f87171" /> Faulty
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#818cf8' }}>{fixedBoards.length}</div>
            <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={14} color="#818cf8" /> Fixed
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#34d399' }}>{noFaultBoards.length}</div>
            <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={14} color="#34d399" /> No Fault
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveFilter('ALL')}
          className="pill-button btn-secondary"
          style={{ padding: '8px 20px', fontSize: '14px', backgroundColor: activeFilter === 'ALL' ? 'var(--text-primary)' : 'var(--bg-card)', color: activeFilter === 'ALL' ? 'var(--text-inverse)' : 'var(--text-primary)' }}
        >
          All ({boards.length})
        </button>
        <button
          onClick={() => setActiveFilter('FAULTY')}
          className="pill-button btn-secondary"
          style={{ padding: '8px 20px', fontSize: '14px', backgroundColor: activeFilter === 'FAULTY' ? 'rgba(239, 68, 68, 0.2)' : 'var(--bg-card)', color: '#f87171', border: '1px solid #7f1d1d' }}
        >
          Faulty ({faultyBoards.length})
        </button>
        <button
          onClick={() => setActiveFilter('FIXED')}
          className="pill-button btn-secondary"
          style={{ padding: '8px 20px', fontSize: '14px', backgroundColor: activeFilter === 'FIXED' ? 'rgba(99, 102, 241, 0.2)' : 'var(--bg-card)', color: '#818cf8', border: '1px solid #3730a3' }}
        >
          Fixed ({fixedBoards.length})
        </button>
        <button
          onClick={() => setActiveFilter('NO_FAULT')}
          className="pill-button btn-secondary"
          style={{ padding: '8px 20px', fontSize: '14px', backgroundColor: activeFilter === 'NO_FAULT' ? 'rgba(16, 185, 129, 0.2)' : 'var(--bg-card)', color: '#34d399', border: '1px solid #064e3b' }}
        >
          No Fault ({noFaultBoards.length})
        </button>
      </div>

      {/* PCB Grid */}
      <div className="minimal-section" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
          {filteredBoards.map((board, i) => {
            const status = board.status || (board.isFaulty ? 'FAULTY' : 'NO_FAULT');
            const isFaulty = status === 'FAULTY';
            const isFixed = status === 'FIXED';
            const isNoFault = status === 'NO_FAULT';

            let borderColor = '#064e3b';
            let bgColor = 'rgba(6, 78, 59, 0.15)';
            let badgeBg = '#10b981';
            let badgeText = 'NO FAULT';
            let textColor = '#34d399';

            if (isFaulty) {
              borderColor = '#7f1d1d';
              bgColor = 'rgba(127, 29, 29, 0.15)';
              badgeBg = '#dc2626';
              badgeText = 'FAULTY';
              textColor = '#f87171';
            } else if (isFixed) {
              borderColor = '#3730a3';
              bgColor = 'rgba(99, 102, 241, 0.15)';
              badgeBg = '#6366f1';
              badgeText = 'FIXED';
              textColor = '#818cf8';
            }

            return (
              <Link 
                key={i}
                to={`/reports/detail?jobId=${jobId}&boardId=${board.boardId}${batchNum ? `&batchNum=${batchNum}` : ''}${pcbDesignId ? `&pcbDesignId=${pcbDesignId}` : ''}`}
                style={{
                  display: 'block',
                  textDecoration: 'none',
                  color: 'inherit',
                  padding: '24px',
                  borderRadius: '12px',
                  border: `1px solid ${borderColor}`,
                  backgroundColor: bgColor,
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                  cursor: 'pointer'
                }}
                onMouseOver={e => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.transform = 'none';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Board ID</div>
                    <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px' }}>{board.boardId}</div>
                  </div>
                  <div style={{ padding: '4px 10px', backgroundColor: badgeBg, color: 'white', borderRadius: '6px', fontSize: '11px', fontWeight: '800', letterSpacing: '0.05em' }}>
                    {badgeText}
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px', color: textColor }}>
                  <span style={{ display: 'flex', alignItems: 'center', fontSize: '14px', fontWeight: '600' }}>
                    View Details <ArrowRight size={16} style={{ marginLeft: '4px' }} />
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
