export function PageStub({ title, note }: { title: string; note: string }) {
  return (
    <div className="card border-dashed">
      <h2 className="text-base font-semibold text-white mb-1">{title}</h2>
      <p className="text-sm text-gray-500">{note}</p>
    </div>
  );
}
