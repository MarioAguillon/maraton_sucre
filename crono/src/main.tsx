import '@fontsource/anton/latin-400.css';
import '@fontsource/barlow-semi-condensed/latin-500.css';
import '@fontsource/barlow-semi-condensed/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import './estilos.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { iniciar } from './datos/tienda';

void iniciar();
createRoot(document.getElementById('app')!).render(<StrictMode><App /></StrictMode>);
