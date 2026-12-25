interface Props {
  valor: string;
  cambiar: (v: string) => void;
  accion: string;
  alAccionar: () => void;
}

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function Teclado({ valor, cambiar, accion, alAccionar }: Props) {
  const poner = (t: string) => valor.length < 3 && cambiar((valor + t).replace(/^0+/, ''));
  return (
    <div className="teclado">
      {TECLAS.map((t) => <button key={t} onClick={() => poner(t)}>{t}</button>)}
      <button className="borrar" onClick={() => cambiar(valor.slice(0, -1))} disabled={!valor}>Borrar</button>
      <button onClick={() => poner('0')}>0</button>
      <span className="hueco" />
      <button className="accion" onClick={alAccionar} disabled={!valor}>
        {accion}
      </button>
    </div>
  );
}
