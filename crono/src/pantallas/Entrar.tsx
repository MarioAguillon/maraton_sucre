import { useRef, useState, type FormEvent } from 'react';
import { PUESTOS } from '../carrera';
import { Hoja } from '../componentes/Hoja';
import { ponerColaborador, ponerSinSenal, recordar, reiniciarEnsayo, useTienda } from '../datos/tienda';
import logo from '../logo.webp';

const AYUDA = { salida: 'Da la largada', paso: 'Registra quién pasa', meta: 'Registra las llegadas' };

export function Entrar({ entrar, verClasificacion }: { entrar: (id: string) => void; verClasificacion: () => void }) {
  const { colaborador, sinSenal } = useTienda();
  const [nombre, setNombre] = useState(colaborador);
  const [pidiendoNombre, setPidiendoNombre] = useState(!colaborador);
  const [falta, setFalta] = useState(false);
  const [ensayo, setEnsayo] = useState(false);
  const campo = useRef<HTMLInputElement>(null);

  function continuar(e: FormEvent) {
    e.preventDefault();
    const n = nombre.trim();
    if (!n) {
      setFalta(true);
      campo.current?.focus();
      return;
    }
    ponerColaborador(n);
    setPidiendoNombre(false);
    scrollTo(0, 0);
  }

  if (pidiendoNombre) {
    return (
      <main className="telefono noche entrada">
        <Montanas />
        <header>
          <img src={logo} alt="¼ Maratón Bolívar - Sucre" width="84" height="84" />
          <h1>Bolívar<br />Sucre</h1>
        </header>
        <form onSubmit={continuar} className={falta && !nombre.trim() ? 'falta' : ''}>
          <h2><label htmlFor="nombre">¿Cómo te llamas?</label></h2>
          <input id="nombre" ref={campo} value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="given-name" maxLength={40} aria-describedby="nota-nombre" />
          <p id="nota-nombre">{falta && !nombre.trim() ? 'Escribe tu nombre para continuar.' : 'Así se sabe quién tomó cada tiempo.'}</p>
          <button className="seguir">Continuar</button>
        </form>
      </main>
    );
  }

  return (
    <main className="telefono noche entrada lugares">
      <Montanas />
      <header>
        <img src={logo} alt="¼ Maratón Bolívar - Sucre" width="64" height="64" />
        <div>
          <h2>Hola, {colaborador}.<br />Toca el lugar donde estás</h2>
          <button className="texto claro" onClick={() => setPidiendoNombre(true)}>No soy {colaborador}</button>
        </div>
      </header>
      <ol className="ruta">
        {PUESTOS.map((p) => (
          <li key={p.id} className={`${p.tipo} ${p.modalidad ? `m${p.modalidad}` : ''}`}>
            <button onClick={() => entrar(p.id)}>
              <span className="km">{String(p.km).replace('.', ',')}<small>km</small></span>
              <span className="nombre"><b>{p.nombre}</b>{AYUDA[p.tipo]}</span>
              <svg viewBox="0 0 24 24" aria-hidden><path d="m9 4 8 8-8 8" /></svg>
            </button>
          </li>
        ))}
      </ol>
      <button className="borde claro" onClick={verClasificacion}>Ver la clasificación</button>
      <button className="texto claro" onClick={() => setEnsayo(true)}>Ensayo con corredores inventados: opciones</button>
      {ensayo && (
        <Hoja titulo="Ensayo" cerrar={() => setEnsayo(false)}>
          <label className="interruptor">
            <input id="sin-senal" type="checkbox" checked={sinSenal} onChange={(e) => ponerSinSenal(e.target.checked)} />
            <span><b>Fingir que no hay señal</b>Registra corredores así, apágalo y mira cómo suben solos.</span>
          </label>
          <button className="borde" onClick={() => { recordar('guia', ''); setEnsayo(false); }}>Mostrar la guía otra vez</button>
          <button className="borde" onClick={() => { void reiniciarEnsayo(false); setEnsayo(false); }}>Carrera a medio camino</button>
          <button className="borde" onClick={() => { void reiniciarEnsayo(true); setEnsayo(false); }}>Empezar desde la largada</button>
        </Hoja>
      )}
    </main>
  );
}

const Montanas = () => (
  <svg className="montanas" viewBox="0 0 480 360" preserveAspectRatio="xMidYMin slice" aria-hidden>
    <defs>
      <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#4A1580" /><stop offset=".55" stopColor="#B52C74" /><stop offset="1" stopColor="#FF8A5C" /></linearGradient>
      <linearGradient id="base" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2B0A52" /><stop offset="1" stopColor="#16042E" /></linearGradient>
    </defs>
    <path fill="url(#cielo)" d="M0 0h480v360H0z" />
    <circle cx="352" cy="150" r="34" fill="#FFD9A8" />
    <path fill="#8A2A78" d="M0 178c40-10 62-44 96-52 26-6 40 22 66 18 34-6 50-58 84-60 30-2 44 48 78 56 40 10 70-26 104-22 20 2 34 18 52 26v216H0z" />
    <path fill="#5A1C70" d="M0 214c34-4 58-34 92-34 38 0 58 34 98 30 42-4 62-52 104-50 40 2 54 44 92 48 34 4 60-20 94-16v168H0z" />
    <path fill="#6E2580" d="M294 160c40 2 54 44 92 48-30 6-52-2-70-16-10-8-16-20-22-32z" />
    <path fill="url(#base)" d="M0 262c50 6 78-26 124-24 54 2 74 40 128 38 50-2 76-42 128-38 40 2 66 22 100 20v102H0z" />
  </svg>
);
