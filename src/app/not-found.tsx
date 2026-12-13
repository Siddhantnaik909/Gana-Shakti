import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell flex flex-col items-center py-24 text-center">
      <p className="font-mono text-[10px] tracking-[0.2em] text-ink-soft uppercase">Error 404</p>
      <h1 className="mt-4 max-w-lg text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.02]">
        That aisle doesn&apos;t exist.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
        The page you were looking for has been moved or retired. The catalogue is still here, and so
        are our engineers.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/products" className="btn btn-primary">Browse the catalogue</Link>
        <Link href="/contact" className="btn btn-outline">Talk to a specialist</Link>
      </div>
    </div>
  );
}
