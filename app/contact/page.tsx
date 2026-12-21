import { ArrowUpRight } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";

export default function ContactPage() {
  return (
    <>
      <main className="min-h-dvh bg-ink pt-32 pb-24">
        <div className="max-w-4xl mx-auto px-6 sm:px-10">
          {/* header */}
          <div className="text-center">
            <p className="page-kicker mb-5">
              ▸ Get in touch
            </p>
            <h1 className="page-title mb-5">
              Let&apos;s talk.
            </h1>
            <p className="page-copy max-w-md mx-auto mb-10">
              Tell us about your project. We&apos;ll get back within 24 hours
              with an honest read on what it would take.
            </p>

            {/* Direct email + phone. The form below is always open. */}
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
              <a
                href="mailto:info@larpn.dev"
                className="group inline-flex items-center gap-2 px-6 py-3 border border-white/15 text-white rounded-full text-sm font-light hover:border-ember hover:text-ember transition-colors"
              >
                info@larpn.dev
                <ArrowUpRight
                  size={14}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </a>
              <a
                href="tel:+15714987499"
                className="group inline-flex items-center gap-2 px-6 py-3 border border-white/15 text-white rounded-full text-sm font-light hover:border-ember hover:text-ember transition-colors"
              >
                +1 (571) 498-7499
                <ArrowUpRight
                  size={14}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </a>
            </div>
          </div>

          {/* Rises into place once the page has faded in (see .contact-form-enter). */}
          <div id="contact-form" className="contact-form-enter">
            <ContactForm />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
