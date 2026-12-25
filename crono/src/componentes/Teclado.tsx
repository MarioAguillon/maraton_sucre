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
      <span />
      <button className="accion" onClick={alAccionar} disabled={!valor}>
        {accion}
        <svg viewBox="0 0 60 24" aria-hidden><path d="m6 3 10 9-10 9M24 3l10 9-10 9M42 3l10 9-10 9" /></svg>
      </button>
    </div>
  );
}
