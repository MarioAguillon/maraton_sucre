import { useState } from 'react';
import { anular, ponerNumero, useTienda } from '../datos/tienda';
import { horaDelDia } from '../reglas/formato';
import { marcasDe, revisar } from '../reglas/registro';
import { respaldo } from '../reglas/resultados';
import type { Marca, Puesto } from '../tipos';
import { Dorsal } from './Dorsal';
import { Hoja } from './Hoja';
import { Teclado } from './Teclado';

export function Marcas({ puesto, cerrar }: { puesto: Puesto; cerrar: () => void }) {
  const { eventos, corredores, colaborador } = useTienda();
  const [elegida, setElegida] = useState<Marca | null>(null);
  const [numero, setNumero] = useState('');
  const [copiado, setCopiado] = useState('');
  const marcas = marcasDe(eventos, puesto.id);
  const quien = (d: number | null) => corredores.find((c) => c.dorsal === d);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(respaldo(puesto.nombre, colaborador, marcas, horaDelDia));
      setCopiado('Copiado. Pégalo en WhatsApp.');
    } catch {
      setCopiado('Este celular no dejó copiar.');
    }
  }

  if (elegida) {
    const motivo = numero ? revisar(+numero, puesto, corredores, eventos) : null;
    return (
      <Hoja titulo="Corregir registro" cerrar={cerrar}>
        <Dorsal numero={numero} nombre={quien(+numero)?.nombre} vacio="Escribe el número correcto" tono={motivo ? 'mal' : 'neutro'}
          detalle={motivo ?? `Antes: ${elegida.dorsal ?? 'sin número'}, ${horaDelDia(elegida.hora)}`} />
        <Teclado valor={numero} cambiar={setNumero} accion="Cambiar" alAccionar={() => {
          if (motivo) return;
          ponerNumero(elegida, +numero);
          setElegida(null);
        }} />
        <div className="par">
          <button className="borde" onClick={() => setElegida(null)}>Dejar como estaba</button>
          <button className="borde peligro" onClick={() => { void anular(elegida); setElegida(null); }}>Anular registro</button>
        </div>
      </Hoja>
    );
  }

  return (
    <Hoja titulo={`${marcas.length} registros`} cerrar={cerrar}>
      <ul className="lista">
        {marcas.toReversed().map((m) => (
          <li key={m.id}>
            <button onClick={() => { setElegida(m); setNumero(''); }}>
              <b>{m.dorsal ?? '?'}</b>
              <span>{m.dorsal === null ? 'Falta el número' : quien(m.dorsal)?.nombre ?? 'No está inscrito'}</span>
              <time>{horaDelDia(m.hora)}</time>
              <u>Corregir</u>
            </button>
          </li>
        ))}
        {!marcas.length && <li className="vacio">Aquí van quedando los corredores que registres.</li>}
      </ul>
      {!!marcas.length && <button className="borde" onClick={copiar}>{copiado || 'Copiar todo para WhatsApp'}</button>}
    </Hoja>
  );
}
