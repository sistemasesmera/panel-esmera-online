import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
      <p className="text-8xl font-black text-slate-200 select-none leading-none">404</p>
      <h1 className="mt-4 text-2xl font-black text-slate-900">Página no encontrada</h1>
      <p className="mt-2 text-sm text-slate-500 text-center max-w-sm">
        La dirección que buscas no existe o ha sido movida.
      </p>
      <Link
        href="/dashboard"
        className="mt-8 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition-colors"
      >
        Volver al dashboard
      </Link>
    </div>
  );
}
