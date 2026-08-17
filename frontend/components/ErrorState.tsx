export function ErrorState({ error }: { error: string }) {
  return (
    <div className="card border-rose-500/30 bg-rose-500/5">
      <p className="text-sm text-rose-300">
        Couldn&apos;t reach the CloudOps360 API. {error}
      </p>
      <p className="text-xs text-gray-500 mt-2">
        Make sure the backend is running (<code>docker compose up</code> or <code>uvicorn app.main:app</code>).
      </p>
    </div>
  );
}
