import PublicSidebar from "@/components/layout/PublicSidebar";
import TopBar from "@/components/layout/TopBar";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PublicSidebar />
      <TopBar />
      <main style={{ marginLeft: "var(--public-sidebar-width)", minHeight: "100vh" }}>
        {children}
      </main>
    </>
  );
}
