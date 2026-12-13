"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="narrow"><h1>Algo falló al cargar</h1><button type="button" className="btn primary" onClick={reset}>Intentar de nuevo</button></div>;
}
