import { useEffect, useRef, type ReactNode } from 'react';

/** Panel que sube desde abajo, al alcance del pulgar. */
export function Hoja({ titulo, cerrar, children }: { titulo: string; cerrar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} className="hoja" onClose={cerrar} onClick={(e) => e.target === ref.current && cerrar()} aria-label={titulo}>
      <div className="contenido">
        <header><h2>{titulo}</h2><button className="texto" onClick={cerrar}>Cerrar</button></header>
        {children}
      </div>
    </dialog>
  );
}
