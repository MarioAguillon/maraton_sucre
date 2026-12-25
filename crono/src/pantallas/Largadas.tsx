import { useEffect, useState } from 'react';
import { MODALIDADES, ORDEN_MODALIDADES } from '../carrera';
import { Guia } from '../componentes/Guia';
import { Hoja } from '../componentes/Hoja';
import { Barra, Subida } from '../componentes/Marco';
import { Cifras, useAhora } from '../componentes/Reloj';
import { vibrar } from '../componentes/aviso';
import { anular, darLargada, useTienda } from '../datos/tienda';
import foto from '../fotos/salida.webp';
import { horaDelDia, leerHora, tiempo } from '../reglas/formato';
import { largadaDe } from '../reglas/registro';
import type { ModalidadId } from '../tipos';

/** Las dos salidas se manejan desde Sucre: avisan por teléfono y aquí se toca el botón. */
export function Largadas({ volver }: { volver: () => void }) {
  const { eventos, corredores, colaborador } = useTienda();
  const ahora = useAhora();
  const [armada, setArmada] = useState<ModalidadId | null>(null);
  const [aMano, setAMano] = useState<ModalidadId | null>(null);

  // Si no confirman pronto, el botón se desarma solo.
  useEffect(() => {
    if (!armada) return;
    const id = setTimeout(() => setArmada(null), 20_000);
    return () => clearTimeout(id);
  }, [armada]);

  const pendiente = ORDEN_MODALIDADES.find((m) => !largadaDe(eventos, m));

  return (
    <main className="telefono puesto noche">
      <Barra titulo="Largadas" detalle={colaborador} volver={volver}><Subida /></Barra>
      <Guia>
        {armada
          ? `Cuando te digan "¡salieron!" en ${MODALIDADES[armada].lugarSalida}, toca el botón verde.`
          : pendiente
            ? `Llama a ${MODALIDADES[pendiente].lugarSalida}. Cuando estén listos, toca su botón rojo.`
            : 'Los dos relojes ya están corriendo. Toca la flecha de arriba para seguir.'}
      </Guia>
      <div className="largadas" style={{ backgroundImage: `linear-gradient(#16042eb3, #16042e99), url(${foto})` }}>
        {ORDEN_MODALIDADES.map((m) => {
          const mod = MODALIDADES[m];
          const l = largadaDe(eventos, m);
          const n = corredores.filter((c) => c.modalidad === m && !c.retirado).length;
          return (
            <section key={m} className={`largada m${m} ${l ? 'corriendo' : ''}`}>
              <div>
                <h2>{mod.lugarSalida}</h2>
                <p className="cual">{mod.nombre}</p>
                <p>{l ? <>Salieron {n} a las {horaDelDia(l.hora)}</> : <>{n} corredores</>}</p>
                <button className="texto" onClick={() => setAMano(m)}>{l ? 'Corregir la hora' : 'Escribir la hora'}</button>
              </div>
              {l ? (
                <Cifras>{tiempo(ahora - l.hora)}</Cifras>
              ) : (
                <button className={`pito ${armada === m ? 'armada' : ''}`} aria-label={armada === m ? `Ya salieron de ${mod.lugarSalida}` : `Dar la largada de ${mod.lugarSalida}`} onClick={() => {
                  if (armada !== m) return setArmada(m);
                  void darLargada(m, Date.now());
                  setArmada(null);
                  vibrar(true);
                }}>
                  <span>{armada === m ? <>¡Ya<br />salieron!</> : <>Dar la<br />largada</>}</span>
                </button>
              )}
            </section>
          );
        })}
      </div>
      {aMano && <HoraAMano modalidad={aMano} cerrar={() => setAMano(null)} />}
    </main>
  );
}

function HoraAMano({ modalidad, cerrar }: { modalidad: ModalidadId; cerrar: () => void }) {
  const { eventos } = useTienda();
  const [texto, setTexto] = useState('');
  const [falla, setFalla] = useState('');
  const [seguro, setSeguro] = useState(false);
  const l = largadaDe(eventos, modalidad);
  const lugar = MODALIDADES[modalidad].lugarSalida;

  function guardar() {
    const hora = leerHora(texto, Date.now());
    if (hora === null) return setFalla('Escribe hora, minutos y segundos. Ejemplo: 6:45:03');
    if (hora > Date.now()) return setFalla('Esa hora todavía no ha llegado');
    void darLargada(modalidad, hora);
    cerrar();
  }

  return (
    <Hoja titulo={`Hora de salida en ${lugar}`} cerrar={cerrar}>
      <p>Si se cayó la llamada, escribe la hora exacta en que salieron.</p>
      <form className="hora" onSubmit={(e) => { e.preventDefault(); guardar(); }}>
        <input id="hora" inputMode="numeric" placeholder="6:45:03" aria-label="Hora de salida" value={texto} onChange={(e) => {
          const d = e.target.value.replace(/\D/g, '').slice(0, 6);
          setTexto(d.replace(/^(\d{1,2})(\d{2})(\d{2})$/, '$1:$2:$3'));
          setFalla('');
        }} />
        {falla && <p className="falla" role="alert">{falla}</p>}
        <button className="seguir">Guardar hora</button>
      </form>
      {l && (
        <button className="borde peligro" onClick={() => { if (!seguro) return setSeguro(true); void anular(l); cerrar(); }}>
          {seguro ? 'Sí, no han salido todavía' : 'Fue un error, no han salido'}
        </button>
      )}
    </Hoja>
  );
}
