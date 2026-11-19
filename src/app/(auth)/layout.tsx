export default function AuthLayout({ children }: { children: React.ReactNode }) {
  // Each auth page owns its own surface: /register uses a split ledger layout,
  // /login keeps the compact centered card.
  return <>{children}</>
}
