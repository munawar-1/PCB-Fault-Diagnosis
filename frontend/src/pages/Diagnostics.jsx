import React, { useState, useEffect } from 'react';
import { Search, ArrowRight } from 'lucide-react';

export default function Diagnostics({ designs, selectedDesignId, setSelectedDesignId }) {
  const [errorCodeQuery, setErrorCodeQuery] = useState('');
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    setRecommendations([]);
  }, [selectedDesignId]);

  const handleSingleSearch = (e) => {
    e.preventDefault();
    if (!selectedDesignId || !errorCodeQuery) {
      alert("Please select a PCB Blueprint and enter an error code.");
      return;
    }
    fetch(`http://localhost:8080/api/v1/ai/recommendations?pcbDesignId=${selectedDesignId}&errorCode=${errorCodeQuery}`)
      .then(res => res.json())
      .then(data => setRecommendations(data))
      .catch(err => console.error(err));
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

      {recommendations.length > 0 && (
        <div className="minimal-grid">
          {recommendations.map((rec, i) => (
            <div key={i} className="result-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div className="high-contrast-text">{rec.matchedErrorCode}</div>
                <div style={{ fontSize: '18px', fontWeight: '800' }}>{(rec.similarityScore * 100).toFixed(0)}%</div>
              </div>
              
              <div style={{ marginBottom: '32px' }}>
                <span style={{ color: '#666', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Test Point</span>
                <div style={{ fontSize: '20px', fontWeight: '600' }}>{rec.testPointName}</div>
              </div>

              <div>
                <span style={{ color: '#666', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Repair Step</span>
                <p style={{ fontSize: '18px', marginTop: '8px', lineHeight: '1.6' }}>{rec.recommendedRepair}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
