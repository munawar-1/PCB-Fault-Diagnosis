import { useState, useEffect } from 'react'
import './index.css'

function App() {
  const [designs, setDesigns] = useState([])
  
  useEffect(() => {
    // In the future this will fetch from the backend
    setDesigns([
      { id: '1', name: 'Motherboard Rev 2.0' },
      { id: '2', name: 'Power Supply Unit v1' }
    ]);
  }, []);

  return (
    <div className="container">
      <header className="header">
        <h1>PCB Fault Diagnosis Dashboard</h1>
      </header>
      <main className="main-content">
        <section className="card">
          <h2>Select PCB Design</h2>
          <select className="select-input">
            <option value="">-- Choose a Blueprint --</option>
            {designs.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </section>
        
        <section className="card mt-20">
          <h2>Report New Error</h2>
          <div className="form-group">
            <label>Error Code</label>
            <input type="text" className="text-input" placeholder="e.g. E-102" />
          </div>
          <div className="form-group mt-10">
            <label>Test Point</label>
            <input type="text" className="text-input" placeholder="e.g. TP1" />
          </div>
          <button className="primary-button mt-10">Get Repair Recommendations</button>
        </section>
      </main>
    </div>
  )
}

export default App
