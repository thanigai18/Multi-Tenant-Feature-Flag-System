import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Gateway from './pages/Gateway';
import SuperAdmin from './pages/SuperAdmin';
import OrgAdmin from './pages/OrgAdmin';
import UserChecker from './pages/UserChecker';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Gateway />} />
          <Route path="/superadmin" element={<SuperAdmin />} />
          <Route path="/admin" element={<OrgAdmin />} />
          <Route path="/user" element={<UserChecker />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
