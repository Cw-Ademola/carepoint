export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6">
        <p className="mb-6 text-xl font-bold text-brand">CarePoint</p>
        {children}
      </div>
    </main>
  );
}