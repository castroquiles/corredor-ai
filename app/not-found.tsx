import Link from "next/link";
export default function NotFound() {
  return <div className="narrow"><h1>Página no encontrada</h1><p><Link href="/">Volver al inicio</Link></p></div>;
}
