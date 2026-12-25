import { useRef, useState, type FormEvent } from 'react';
import { puestoPorId } from '../carrera';
import { Guia } from '../componentes/Guia';
import { Hoja } from '../componentes/Hoja';
import { COMPANERO, SIN_NUMERO } from '../datos/ensayo';
import { ponerColaborador, ponerSinSenal, recordado, recordar, reiniciarEnsayo, useTienda } from '../datos/tienda';
import meta from '../fotos/meta.webp';
import numeros from '../fotos/numeros.webp';
import salida from '../fotos/salida.webp';
import via from '../fotos/via.webp';
import logo from '../logo.webp';
import { largadaDe } from '../reglas/registro';
import type { Evento } from '../tipos';

/** La prueba cuenta la carrera en orden: dice cuál es el siguiente lugar por tocar. */
function siguientePaso(eventos: Evento[], faltanNumeros: number): { ir: string; texto: string } {
  const anoto = (tipo: string) =>
    eventos.some((e) => e.clase === 'marca' && !e.anulada && e.dorsal !== null && e.colaborador !== COMPANERO && puestoPorId(e.puesto)?.tipo === tipo);
  const salieron = largadaDe(eventos, '10k') && largadaDe(eventos, '6k');
  if (!salieron && faltanNumeros === SIN_NUMERO) return { ir: 'numeros', texto: 'Paso 1 de 5. Es el día antes. Entrega un número: toca el botón amarillo.' };
  if (!salieron) return { ir: 'largadas', texto: 'Paso 2 de 5. Hoy es la carrera y tú estás en Sucre. Da las dos largadas.' };
  if (!anoto('paso')) return { ir: 'h1', texto: 'Paso 3 de 5. Imagina que pasaron 20 minutos. Toca Punto 1.' };
  if (!anoto('meta')) return { ir: 'meta1', texto: 'Paso 4 de 5. Ya van llegando a Sucre. En la meta, toca Persona 1.' };
  return { ir: '', texto: 'Paso 5 de 5. Mira cómo quedó la carrera: toca Ver los tiempos.' };
}

export function Entrar({ entrar, verClasificacion }: { entrar: (id: string) => void; verClasificacion: () => void }) {
  const { colaborador, sinSenal, eventos, inscritos } = useTienda();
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

  const faltanNumeros = inscritos.filter((i) => i.dorsal === null).length;
  const paso = siguientePaso(eventos, faltanNumeros);
  const conGuia = recordado('guia') !== 'no';

  const grupos: { titulo: string; foto: string; puestos: [string, string, string][] }[] = [
    { titulo: 'Entregar números', foto: numeros, puestos: [['numeros', faltanNumeros ? `Faltan ${faltanNumeros}` : 'Ver lista', 'el día antes']] },
    { titulo: 'Dar las largadas', foto: salida, puestos: [['largadas', '10K y 6K', 'desde Sucre']] },
    { titulo: 'Anotar quién pasa', foto: via, puestos: [['h1', 'Punto 1', 'hidratación'], ['h2', 'Punto 2', 'hidratación']] },
    { titulo: 'Recibir en la meta', foto: meta, puestos: [['meta1', 'Persona 1', 'Sucre'], ['meta2', 'Persona 2', 'Sucre']] },
  ];

  if (pidiendoNombre) {
    return (
      <main className="telefono noche entrada" style={{ backgroundImage: `linear-gradient(#16042e40, #16042e4d 40%, #16042e 72%), url(${salida})` }}>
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
    <main className="telefono noche lugares">
      <header>
        <img src={logo} alt="¼ Maratón Bolívar - Sucre" width="62" height="62" />
        <div>
          <h1>Hola, {colaborador}</h1>
          <button className="texto claro" onClick={() => setPidiendoNombre(true)}>No soy {colaborador}</button>
        </div>
      </header>
      <Guia>{paso.texto}</Guia>
      {grupos.map((g) => (
        <section key={g.titulo} className={`tarea ${g.puestos.length === 1 ? 'una' : ''}`} style={{ backgroundImage: `linear-gradient(90deg, #16042ef0 8%, #16042e80 75%), url(${g.foto})` }}>
          <h2>{g.titulo}</h2>
          <div>
            {g.puestos.map(([id, nombre, detalle]) => (
              <button key={id} className={`placa ${conGuia && paso.ir === id ? 'sigue' : ''}`} onClick={() => entrar(id)}>
                <b>{nombre}</b>{detalle}
              </button>
            ))}
          </div>
        </section>
      ))}
      <button className={`placa tiempos ${conGuia && paso.ir === '' ? 'sigue' : ''}`} onClick={verClasificacion}><b>Ver los tiempos</b></button>
      <button className="texto claro" onClick={() => setEnsayo(true)}>Es una prueba con corredores inventados: opciones</button>
      {ensayo && (
        <Hoja titulo="Opciones de la prueba" cerrar={() => setEnsayo(false)}>
          <label className="interruptor">
            <input id="sin-senal" type="checkbox" checked={sinSenal} onChange={(e) => ponerSinSenal(e.target.checked)} />
            <span><b>Fingir que no hay señal</b>Registra corredores así, apágalo y mira cómo suben solos.</span>
          </label>
          <button className="borde" onClick={() => { recordar('guia', ''); setEnsayo(false); }}>Mostrar la guía otra vez</button>
          <button className="borde" onClick={() => { recordar('guia', ''); void reiniciarEnsayo(); setEnsayo(false); }}>Empezar la prueba de nuevo</button>
        </Hoja>
      )}
    </main>
  );
}
