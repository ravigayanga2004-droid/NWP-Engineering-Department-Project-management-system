export default function Loading() {
  return (
    <div aria-busy="true" className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <div className="h-8 w-48 rounded-md bg-muted" />
      <div className="h-64 rounded-lg border bg-muted/40 motion-safe:animate-pulse" />
    </div>
  );
}
