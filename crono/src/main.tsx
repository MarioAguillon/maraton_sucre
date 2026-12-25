import '@fontsource-variable/lexend/wght.css';
import './estilos.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { iniciar } from './datos/tienda';

void iniciar();
createRoot(document.getElementById('app')!).render(<StrictMode><App /></StrictMode>);
