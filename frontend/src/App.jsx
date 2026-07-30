import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Diagnostics from './pages/Diagnostics';
import KnowledgeBase from './pages/KnowledgeBase';
import DiagnosisResults from './pages/DiagnosisResults';
import MasterReport from './pages/MasterReport';
import DetailReport from './pages/DetailReport';

function App() {
  const [designs, setDesigns] = useState([]);
  const [selectedDesignId, setSelectedDesignId] = useState('');

  const fetchDesigns = () => {
    fetch('http://localhost:8080/api/v1/pcb-designs')
      .then(response => response.json())
      .then(data => setDesigns(data))
      .catch(error => console.error(error));
  };

  useEffect(() => {
    fetchDesigns();
  }, []);

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route 
          path="/" 
          element={
            <Diagnostics 
              designs={designs} 
              selectedDesignId={selectedDesignId} 
              setSelectedDesignId={setSelectedDesignId} 
              refreshDesigns={fetchDesigns}
            />
          } 
        />
        <Route 
          path="/training" 
          element={
            <KnowledgeBase 
              designs={designs} 
              selectedDesignId={selectedDesignId} 
              setSelectedDesignId={setSelectedDesignId}
              refreshDesigns={fetchDesigns}
            />
          } 
        />
        <Route path="/diagnosis/results" element={<DiagnosisResults />} />
        <Route path="/reports/master" element={<MasterReport />} />
        <Route path="/reports/detail" element={<DetailReport />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
