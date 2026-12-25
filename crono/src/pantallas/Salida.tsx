import { useEffect, useState } from 'react';
import { MODALIDADES } from '../carrera';
import { Guia } from '../componentes/Guia';
import { Marco } from '../componentes/Marco';
import { Cifras, useAhora } from '../componentes/Reloj';
import { vibrar } from '../componentes/aviso';
import { darLargada, useTienda } from '../datos/tienda';
import foto from '../fotos/salida.webp';
import { horaDelDia } from '../reglas/formato';
import { largadaDe } from '../reglas/registro';
import type { Puesto } from '../tipos';

export function Salida({ puesto, volver }: { puesto: Puesto; volver: () => void }) {
  const { eventos, corredores } = useTienda();
  const ahora = useAhora();
  const [armada, setArmada] = useState(false);
  const mod = MODALIDADES[puesto.modalidad!];
  const largada = largadaDe(eventos, mod.id);
  const cuantos = corredores.filter((c) => c.modalidad === mod.id && !c.retirado).length;

  // Si no confirman pronto, el botón se desarma solo.
  useEffect(() => {
    if (!armada) return;
    const id = setTimeout(() => setArmada(false), 6000);
    return () => clearTimeout(id);
  }, [armada]);

  return (
    <Marco puesto={puesto} volver={volver} solo={mod.id}>
      <Guia>
        {largada
          ? 'El reloj de arriba ya está corriendo. Toca Listo para seguir.'
          : armada
            ? '¡Salieron! Toca el botón verde.'
            : 'Imagina que los corredores están listos. Toca el botón rojo.'}
      </Guia>
      <section className={`largada m${mod.id}`} style={{ backgroundImage: `linear-gradient(#16042ecc, #16042e73 45%, #16042ee6), url(${foto})` }}>
        {largada ? (
          <div className="dada">
            <h2>¡Salieron!</h2>
            <p>{cuantos} corredores de {mod.nombre}, a las <b>{horaDelDia(largada.hora)}</b></p>
            <p>Ya puedes guardar el celular. Si hubo un error, avisa al comité.</p>
            <button className="placa" onClick={volver}><b>Listo</b></button>
          </div>
        ) : (
          <>
            <p className="gran-cifra"><strong>{cuantos}</strong> corredores listos<br />en {mod.lugarSalida}</p>
            <button className={`pito ${armada ? 'armada' : ''}`} onClick={() => {
              if (!armada) return setArmada(true);
              void darLargada(mod.id, Date.now());
              vibrar(true);
            }}>
              <span>{armada ? '¡Ya!' : <>Dar la<br />largada</>}</span>
            </button>
            <p className="nota">{armada ? 'Toca otra vez justo cuando salgan' : <>Son las <Cifras>{horaDelDia(ahora)}</Cifras></>}</p>
          </>
        )}
      </section>
    </Marco>
  );
}
