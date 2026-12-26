import { useState } from 'react';
import { MODALIDADES } from '../carrera';
import { anular, darLargada, useTienda } from '../datos/tienda';
import { leerHora } from '../reglas/formato';
import { largadaDe } from '../reglas/registro';
import type { ModalidadId } from '../tipos';
import { Hoja } from './Hoja';

export function HoraSalida({ modalidad, cerrar }: { modalidad: ModalidadId; cerrar: () => void }) {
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
        <button className="principal">Guardar hora</button>
      </form>
      {l && (
        <button className="borde peligro" onClick={() => { if (!seguro) return setSeguro(true); void anular(l); cerrar(); }}>
          {seguro ? 'Sí, no han salido todavía' : 'Fue un error, no han salido'}
        </button>
      )}
    </Hoja>
  );
}
