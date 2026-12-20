import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Footer from "@/components/Footer";
import AuditForm from "@/components/AuditForm";
import Todo from "@/components/Todo";
import { auditForm, pages } from "@/content/copy";
import { siteEmail } from "@/lib/env";

export const metadata: Metadata = {
  title: "Contact",
  description: auditForm.body,
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  const email = siteEmail();
  return (
    <>
      <main>
        <PageHero
          still="s18"
          alt="A bearded man in a white robe and laurel wreath stands on marble steps at night, pointing up at the stars."
          title="Contact"
          purpose={pages.contact.purpose}
          tone="dark"
          place="right"
        />
        <div className="page-body bg-night text-cream">
          <section className="split">
            <p className="h-small">{auditForm.body}</p>
            <AuditForm email={email} />
          </section>
          <Todo what="contact link labels" />
        </div>
      </main>
      <Footer />
    </>
  );
}
