import { useState } from 'react';
import { reiniciar, useTienda } from '../datos/tienda';
import logo from '../logo.webp';

const Flecha = () => <svg viewBox="0 0 24 24" aria-hidden><path d="m8 3 9 9-9 9" /></svg>;

/** Se ve una sola vez: el celular recuerda el lugar y abre directo su panel. */
export function Inicio({ entrar }: { entrar: (id: string) => void }) {
  const { inscritos, real } = useTienda();
  /** Tipo de prueba que está a un toque de borrar lo anterior. */
  const [seguro, setSeguro] = useState<'real' | 'inventada' | null>(null);
  const actual = real ? 'real' : 'inventada';
  const otra = real ? 'inventada' : 'real';
  const faltan = inscritos.filter((i) => i.dorsal === null).length;
  const lugares: [string, string, string, string][] = [
    ['sucre', 'rojo', 'Sucre', 'Doy las salidas y recibo a los que llegan'],
    ['h1', 'azul', 'Hidratación 1', 'Anoto el número de quien pasa'],
    ['h2', 'azul', 'Hidratación 2', 'Anoto el número de quien pasa'],
  ];
  return (
    <main className="telefono inicio">
      <header>
        <img src={logo} alt="¼ Maratón Bolívar - Sucre" width="72" height="72" />
        <h1>¿Dónde vas a estar?</h1>
      </header>
      {lugares.map(([id, color, nombre, trabajo]) => (
        <button key={id} className={`lugar ${color}`} onClick={() => entrar(id)}>
          <span><b>{nombre}</b>{trabajo}</span><Flecha />
        </button>
      ))}
      <h2>Para quien organiza</h2>
      <button className="lugar morado" onClick={() => entrar('numeros')}>
        <span><b>Entregar números</b>{faltan ? `Faltan ${faltan} personas` : 'Todos tienen el suyo'}</span><Flecha />
      </button>
      <button className="lugar morado" onClick={() => entrar('clasificacion')}>
        <span><b>Ver los tiempos</b>Quién va ganando</span><Flecha />
      </button>
      <div className="prueba">
        <p>{real ? 'Prueba real. Todo queda guardado en este celular.' : 'Es una prueba, con corredores inventados.'}</p>
        {seguro ? (
          <>
            <button className="texto" onClick={() => { void reiniciar(seguro === 'real'); setSeguro(null); }}>Sí, borrar todo y empezar</button>
            <button className="texto" onClick={() => setSeguro(null)}>No</button>
          </>
        ) : (
          <>
            <button className="texto" onClick={() => setSeguro(actual)}>Empezar de nuevo</button>
            {import.meta.env.MODE === 'muestra' && <button className="texto" onClick={() => setSeguro(otra)}>{real ? 'Con inventados' : 'Prueba real con Armando'}</button>}
          </>
        )}
      </div>
    </main>
  );
}
