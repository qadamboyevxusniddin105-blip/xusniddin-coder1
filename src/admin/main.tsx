import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AdminApp } from './AdminApp';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { installDomGuard } from '../lib/domGuard';
import '../index.css';

installDomGuard();
document.documentElement.classList.add('dark');
document.documentElement.style.colorScheme = 'dark';
document.body.style.backgroundColor = '#0a0d14';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AdminApp />
    </ErrorBoundary>
  </StrictMode>,
);
