export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="w-full min-h-dvh flex bg-gray-50">
      {children}
    </main>
  )
}