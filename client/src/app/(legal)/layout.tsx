import Footer from "@/components/public/footer";
import Navbar from "@/components/public/navbar";

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <header>
        <Navbar />
      </header>
      <div className="flex-1 py-14 px-5 sm:px-8">{children}</div>
      <Footer />
    </div>
  );
}
