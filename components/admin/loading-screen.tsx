export default function LoadingScreen() {
  return (
    <div role="status" className="grid animate-pulse gap-4">
      <span className="sr-only">Loading</span>
      <div className="h-10 w-56 rounded-key bg-line" />
      <div className="h-64 rounded-screen bg-panel" />
    </div>
  );
}
