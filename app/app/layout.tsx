import { Suspense } from "react";
import AppShell from "./app-shell";
import HomeHeader from "./home-header";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      {/* The search header lives here so every browse page shares it, and keeps its state between pages.
          It hides itself on other routes (detail pages, bookings...). It must stay a direct child of the shell. */}
      <Suspense fallback={null}>
        <HomeHeader />
      </Suspense>
      {children}
    </AppShell>
  );
}