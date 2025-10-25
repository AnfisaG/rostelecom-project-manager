import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectCard from './pages/ProjectCard';
import Reports from './pages/Reports';
import Login from './pages/Login';

const rostelecomTheme = {
  token: {
    colorPrimary: '#1e5ba6',
    colorSuccess: '#00a86b',
    colorWarning: '#ff9500',
    colorError: '#e74c3c',
    borderRadius: 6,
  },
};

const App: React.FC = () => {
  return (
    <ConfigProvider theme={rostelecomTheme}>
      <AntApp>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="projects" element={<Projects />} />
              <Route path="projects/:id" element={<ProjectCard />} />
              <Route path="reports" element={<Reports />} />
            </Route>
          </Routes>
        </Router>
      </AntApp>
    </ConfigProvider>
  );
};

export default App;