import Link from "next/link";

const linkBase =
  "inline-flex h-11 items-center justify-center rounded-md px-5 font-semibold outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Rumo ao TI</h1>
        <p className="max-w-md text-lg text-muted">
          Plataforma de estudos diários de Design Engineering, UX, AI e Security.
        </p>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Link href="/dashboard" className={`${linkBase} bg-accent text-on-accent hover:bg-accent-hover`}>
          Entrar
        </Link>
        <Link
          href="/design-system"
          className={`${linkBase} border border-border-strong bg-surface text-foreground hover:bg-accent-subtle`}
        >
          Ver design system
        </Link>
      </div>
    </main>
  );
}
