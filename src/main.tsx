import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { KioskProvider } from './store';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('#root 요소가 없습니다 (index.html 확인)');

createRoot(root).render(
  <React.StrictMode>
    <ErrorBoundary name="키오스크">
      <KioskProvider>
        <App />
      </KioskProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
