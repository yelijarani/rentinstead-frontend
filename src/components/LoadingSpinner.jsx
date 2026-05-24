function LoadingSpinner() {
  return (
    <div className="flex justify-center py-12">
      <div className="inline-flex h-14 w-14 animate-spin items-center justify-center rounded-full border-4 border-cyan-100 border-t-cyan-600 text-cyan-600 shadow-lg" />
    </div>
  );
}

export default LoadingSpinner;
