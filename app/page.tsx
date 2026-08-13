import { Dashboard } from "@/components/Dashboard";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";

export default function Page() {
  return (
    <>
      <Dashboard />

      {/* El contenido SEO se renderiza en el servidor, fuera del árbol cliente. */}
      <div className="mx-auto max-w-6xl px-4 pb-4">
        <Faq />
      </div>

      <Footer />
    </>
  );
}
