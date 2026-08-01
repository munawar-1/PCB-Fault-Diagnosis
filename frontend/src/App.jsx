import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Diagnostics from './pages/Diagnostics';
import KnowledgeBase from './pages/KnowledgeBase';
import DiagnosisResults from './pages/DiagnosisResults';
import MasterReport from './pages/MasterReport';
import DetailReport from './pages/DetailReport';
import Login from './pages/Login';
import VisualMapper from './pages/VisualMapper';
import Leaderboard from './pages/Leaderboard';
import UserManagement from './pages/UserManagement';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';

function App() {
  const [designs, setDesigns] = useState([]);
  const [selectedDesignId, setSelectedDesignId] = useState('');

  const fetchDesigns = () => {
    const token = JSON.parse(localStorage.getItem('pcb_auth_user'))?.token;
    fetch('http://localhost:8080/api/v1/pcb-designs', {
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` })
      }
    })
      .then(response => {
        if (!response.ok) throw new Error('Failed to fetch designs');
        return response.json();
      })
      .then(data => setDesigns(data))
      .catch(error => console.error(error));
  };

  useEffect(() => {
    fetchDesigns();
  }, []);

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<ProtectedRoute allowedRoles={['ROLE_TECHNICIAN', 'ROLE_ADMIN']} />}>
            <Route path="/" element={<><Navbar /><Diagnostics designs={designs} selectedDesignId={selectedDesignId} setSelectedDesignId={setSelectedDesignId} refreshDesigns={fetchDesigns}/></>} />
            <Route path="/diagnosis/results" element={<><Navbar /><DiagnosisResults /></>} />
            <Route path="/reports/master" element={<><Navbar /><MasterReport /></>} />
            <Route path="/reports/detail" element={<><Navbar /><DetailReport /></>} />
            <Route path="/leaderboard" element={<><Navbar /><Leaderboard /></>} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']} />}>
            <Route path="/training" element={<><Navbar /><KnowledgeBase designs={designs} selectedDesignId={selectedDesignId} setSelectedDesignId={setSelectedDesignId} refreshDesigns={fetchDesigns}/></>} />
            <Route path="/mapper" element={<><Navbar /><VisualMapper designs={designs} /></>} />
            <Route path="/admin/users" element={<><Navbar /><UserManagement /></>} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
