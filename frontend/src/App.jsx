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
  
  const fetchDesigns = () => {
    fetch('http://localhost:8080/api/v1/pcb-designs')
      .then(response => response.json())
      .then(data => setDesigns(data))
      .catch(error => console.error('Error fetching designs:', error));
  };

  useEffect(() => {
    fetchDesigns();
  }, []);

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
        
        <section className="card mt-20">
          <h2>AI Repair Recommendations</h2>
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
      </main>
    </div>
  )
}

export default App
