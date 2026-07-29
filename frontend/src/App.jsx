import { useState, useEffect } from 'react'
import './index.css'

function App() {
  const [designs, setDesigns] = useState([])
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [selectedDesignId, setSelectedDesignId] = useState('')
  
  // AI recommendation state
  const [errorCodeQuery, setErrorCodeQuery] = useState('')
  const [recommendations, setRecommendations] = useState([])
  
  // Batch processing state
  const [batchFile, setBatchFile] = useState(null)
  const [processedBoards, setProcessedBoards] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedBoardReport, setSelectedBoardReport] = useState(null)

  // Historical data state
  const [historyFile, setHistoryFile] = useState(null);
  const [isHistoryUploading, setIsHistoryUploading] = useState(false);
  const [historyResult, setHistoryResult] = useState('');
  
  const fetchDesigns = () => {
    fetch('http://localhost:8080/api/v1/pcb-designs')
      .then(response => response.json())
      .then(data => setDesigns(data))
      .catch(error => console.error('Error fetching designs:', error));
  };

  useEffect(() => {
    fetchDesigns();
  }, []);

  useEffect(() => {
    if (selectedDesignId) {
      fetch(`http://localhost:8080/api/v1/ai/reports?pcbDesignId=${selectedDesignId}`)
        .then(res => res.json())
        .then(data => setProcessedBoards(data))
        .catch(err => console.error("Error fetching reports:", err));
      setSelectedBoardReport(null);
    }
  }, [selectedDesignId]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName) return;
    
    fetch('http://localhost:8080/api/v1/pcb-designs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, description: newDesc })
    })
    .then(res => res.json())
    .then(() => {
      setNewName('');
      setNewDesc('');
      fetchDesigns();
    })
    .catch(err => console.error("Error creating design:", err));
  };

  const handleGetRecommendations = () => {
    if (!selectedDesignId || !errorCodeQuery) {
      alert("Please select a PCB design and enter an error code!");
      return;
    }
    fetch(`http://localhost:8080/api/v1/ai/recommendations?pcbDesignId=${selectedDesignId}&errorCode=${errorCodeQuery}`)
      .then(res => res.json())
      .then(data => setRecommendations(data))
      .catch(err => console.error("Error fetching recommendations:", err));
  };

  const handleBatchUpload = (e) => {
    e.preventDefault();
    if (!selectedDesignId || !batchFile) {
      alert("Please select a PCB design and a CSV file!");
      return;
    }
    
    setIsProcessing(true);
    
    const formData = new FormData();
    formData.append('file', batchFile);
    formData.append('pcbDesignId', selectedDesignId);
    
    fetch('http://localhost:8080/api/v1/ai/batch-recommendations', {
      method: 'POST',
      body: formData
    })
    .then(async res => {
      if (!res.ok) {
          const text = await res.text();
          throw new Error(text);
      }
      const data = await res.json();
      setProcessedBoards(data);
      alert('Batch processing complete! ' + data.length + ' boards processed.');
    })
    .catch(err => {
      console.error("Error processing batch:", err);
      alert("Error: " + err.message);
    })
    .finally(() => setIsProcessing(false));
  };

  const handleHistoryUpload = (e) => {
    e.preventDefault();
    if (!selectedDesignId || !historyFile) {
      alert("Please select a PCB design and a historical CSV file!");
      return;
    }
    
    setIsHistoryUploading(true);
    setHistoryResult('');
    
    const formData = new FormData();
    formData.append('file', historyFile);
    formData.append('pcbDesignId', selectedDesignId);
    
    fetch('http://localhost:8080/api/v1/ai/historical-upload', {
      method: 'POST',
      body: formData
    })
    .then(async res => {
      const text = await res.text();
      if (!res.ok) throw new Error(text);
      setHistoryResult(text);
    })
    .catch(err => {
      console.error("Error uploading history:", err);
      setHistoryResult("Error: " + err.message);
    })
    .finally(() => setIsHistoryUploading(false));
  };

  const fetchBoardReport = (boardId) => {
    fetch(`http://localhost:8080/api/v1/ai/reports/${boardId}?pcbDesignId=${selectedDesignId}`)
      .then(res => res.json())
      .then(data => setSelectedBoardReport(data))
      .catch(err => console.error("Error fetching report:", err));
  };

  return (
    <div className="container">
      <header className="header">
        <h1>PCB Fault Diagnosis Dashboard</h1>
      </header>
      <main className="main-content">
        
        <section className="card">
          <h2>Add New PCB Design</h2>
          <form onSubmit={handleCreate} className="form-group">
            <label>Design Name</label>
            <input 
              type="text" 
              className="text-input" 
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="e.g. Motherboard Rev 2.0" 
            />
            <label className="mt-10">Description (Optional)</label>
            <input 
              type="text" 
              className="text-input" 
              value={newDesc}
              onChange={e => setNewDesc(e.target.value)}
              placeholder="e.g. Main system board for product X" 
            />
            <button type="submit" className="primary-button mt-10" style={{width: '200px'}}>
              Save Design
            </button>
          </form>
        </section>

        <section className="card mt-20">
          <h2>Select PCB Design context</h2>
          <select 
            className="select-input" 
            value={selectedDesignId}
            onChange={e => setSelectedDesignId(e.target.value)}
          >
            <option value="">-- Choose a Blueprint --</option>
            {designs.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </section>

        <section className="card mt-20" style={{backgroundColor: '#1e293b', borderLeft: '4px solid #4ade80'}}>
          <h2>Train AI: Upload Historical Solved Data</h2>
          <p style={{marginBottom: '10px', color: '#94a3b8'}}>
            Upload a CSV (Board_ID, Test_Point, Error_Code, Symptom, Repair_Action) to generate embeddings and train the AI database.
          </p>
          <form onSubmit={handleHistoryUpload} className="form-group">
            <input 
              type="file" 
              accept=".csv, text/csv, application/vnd.ms-excel"
              style={{ padding: '10px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '6px', width: '100%', color: 'white' }}
              onChange={e => setHistoryFile(e.target.files[0])}
            />
            {historyFile && (
              <div style={{ marginTop: '5px', fontSize: '14px', color: '#4ade80' }}>
                Selected File: {historyFile.name}
              </div>
            )}
            <button 
              type="submit" 
              className="primary-button mt-10" 
              disabled={isHistoryUploading}
            >
              {isHistoryUploading ? 'Generating Embeddings & Training...' : 'Upload & Train Model'}
            </button>
          </form>
          {historyResult && (
            <div className="mt-10" style={{padding: '10px', backgroundColor: '#334155', borderRadius: '4px', color: '#4ade80'}}>
              {historyResult}
            </div>
          )}
        </section>
        
        <section className="card mt-20">
          <h2>AI Repair Recommendations (Single Search)</h2>
          <div className="form-group">
            <label>Incoming Error Code / Symptom</label>
            <input 
              type="text" 
              className="text-input" 
              value={errorCodeQuery}
              onChange={e => setErrorCodeQuery(e.target.value)}
              placeholder="e.g. E-102 overvoltage detected" 
            />
          </div>
          <button onClick={handleGetRecommendations} className="primary-button mt-10">
            Get AI Recommendations
          </button>
          
          {recommendations.length > 0 && (
            <div className="mt-20">
              <h3>Top Similar Historical Fixes:</h3>
              <ul style={{listStyleType: 'none', padding: 0}}>
                {recommendations.map((rec, i) => (
                  <li key={i} style={{
                    padding: '15px', 
                    margin: '10px 0', 
                    border: '1px solid #4ade80', 
                    borderRadius: '8px', 
                    backgroundColor: 'rgba(74, 222, 128, 0.1)'
                  }}>
                    <strong>Match Score:</strong> {(rec.similarityScore * 100).toFixed(1)}% <br/><br/>
                    <strong>Similar Error:</strong> {rec.matchedErrorCode} <br/>
                    <strong>Test Point:</strong> {rec.testPointName} <br/>
                    <strong>Technician Recommendation:</strong> {rec.recommendedRepair}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="card mt-20 mb-20" style={{display: 'flex', gap: '20px'}}>
          <div style={{flex: 1}}>
            <h2>Bulk CSV AI Processing</h2>
            <p style={{marginBottom: '10px', color: '#94a3b8'}}>
              Upload a CSV containing machine logs (columns: Board_ID, Test_Point, Error_Code, Symptom). The backend groups by Board ID.
            </p>
            <form onSubmit={handleBatchUpload} className="form-group">
              <input 
                type="file" 
                accept=".csv, text/csv, application/vnd.ms-excel"
                style={{ padding: '10px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '6px', width: '100%', color: 'white' }}
                onChange={e => setBatchFile(e.target.files[0])}
              />
              {batchFile && (
                <div style={{ marginTop: '5px', fontSize: '14px', color: '#4ade80' }}>
                  Selected File: {batchFile.name}
                </div>
              )}
              <button 
                type="submit" 
                className="primary-button mt-10" 
                disabled={isProcessing}
              >
                {isProcessing ? 'Generating Embeddings...' : 'Process Batch CSV'}
              </button>
            </form>

            {processedBoards.length > 0 && (
              <div className="mt-20">
                <h3>Faulty Boards Detected:</h3>
                <ul style={{listStyleType: 'none', padding: 0}}>
                  {processedBoards.map(boardId => (
                    <li key={boardId} style={{marginBottom: '5px'}}>
                      <button 
                        onClick={() => fetchBoardReport(boardId)}
                        className="secondary-button" 
                        style={{width: '100%', textAlign: 'left', backgroundColor: selectedBoardReport?.boardId === boardId ? '#334155' : 'transparent'}}
                      >
                        Board SN: {boardId}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          
          <div style={{flex: 2, borderLeft: '1px solid #334155', paddingLeft: '20px'}}>
             {selectedBoardReport ? (
               <div>
                 <h2 style={{color: '#4ade80'}}>Repair Steps for {selectedBoardReport.boardId}</h2>
                 {selectedBoardReport.errors.map((err, i) => (
                   <div key={i} style={{
                     padding: '15px', 
                     margin: '10px 0', 
                     border: '1px solid #334155', 
                     borderRadius: '8px', 
                     backgroundColor: 'rgba(0,0,0,0.2)'
                   }}>
                     <strong style={{color: '#f87171'}}>{err.errorCode}</strong> at <strong>{err.testPoint}</strong><br/>
                     <span style={{color: '#94a3b8'}}>{err.symptom}</span>
                     <hr style={{borderColor: '#334155', margin: '10px 0'}} />
                     <strong style={{color: '#4ade80'}}>AI Recommendation ({(err.aiMatchScore * 100).toFixed(1)}% match):</strong>
                     <p style={{margin: '5px 0 0 0'}}>{err.aiRecommendedFix}</p>
                   </div>
                 ))}
               </div>
             ) : (
               <div style={{display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#94a3b8'}}>
                 Select a faulty board on the left to view repair steps.
               </div>
             )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
