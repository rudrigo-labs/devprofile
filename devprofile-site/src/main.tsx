import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './layout/Layout';
import Home from './pages/Home';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import Skills from './pages/Skills';
import Documents from './pages/Documents';
import DocumentViewer from './pages/DocumentViewer';
import Contact from './pages/Contact';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="projetos" element={<Projects />} />
            <Route path="projetos/:slug" element={<ProjectDetails />} />
            <Route path="competencias" element={<Skills />} />
            <Route path="documentos" element={<Documents />} />
            <Route path="documentos/:slug" element={<DocumentViewer />} />
            <Route path="contato" element={<Contact />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </React.StrictMode>
);