import type { Metadata } from "next";
import { Clock, Mail, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { InquiryWizard } from "@/components/contact/InquiryWizard";
import { OfficeCards } from "@/components/contact/OfficeCards";
import { company, telHref } from "@/data/samprecData";
import { pageMetadata } from "@/lib/seo";
import { getOffices } from "@/lib/content";

export const metadata: Metadata = pageMetadata({
  title: "Contact & Request a Proposal",
  description: `Request a proposal or consultation from Samprec Consultants. Offices in Abuja, Indianapolis and Maputo. ${company.primaryPhone} · ${company.primaryEmail}.`,
  path: "/contact",
});

export const revalidate = 60;

export default async function ContactPage() {
  const offices = await getOffices();
  const actions = [
    { icon: Phone, label: "Call", value: company.primaryPhone, href: telHref(company.primaryPhone) },
    { icon: Mail, label: "Email", value: company.primaryEmail, href: `mailto:${company.primaryEmail}` },
    {
      icon: MessageCircle,
      label: "Chat with a consultant",
      value: "+234 806 557 7580 (WhatsApp)",
      href: `https://wa.me/2348065577580?text=${encodeURIComponent("Hello Samprec, I'd like to speak with a consultant.")}`,
    },
    { icon: Clock, label: "Hours", value: company.hours },
  ];

  return (
    <>
      <PageHero
        image="contactHero"
        index="08"
        eyebrow="Contact"
        title="Start with a conversation."
        intro="Send a structured brief, call the office nearest you, or visit us in Abuja, Indianapolis or Maputo. Every enquiry is reviewed by a chartered professional."
      />

      <div className="border-b border-rule bg-white">
        <ul className="container-grid grid sm:grid-cols-2 lg:grid-cols-4">
          {actions.map((a) => {
            const content = (
              <>
                <a.icon className="size-5 text-brass" aria-hidden />
                <span className="t-label mt-4 block text-graphite-light">{a.label}</span>
                <span className="mt-1 block text-sm font-semibold">{a.value}</span>
              </>
            );
            return (
              <li key={a.label} className="border-rule py-8 sm:border-r sm:px-6 sm:first:pl-0 lg:last:border-r-0">
                {a.href ? (
                  <a href={a.href} target={a.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="block hover:text-brass">
                    {content}
                  </a>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <section id="proposal" className="bg-limestone py-20 md:py-28">
        <div className="container-grid">
          <SectionHeading index="01" eyebrow="Request a quotation" title="Tell us about your project." intro="Five quick details. A consultant reviews them and prepares a preliminary assessment and quotation — then presents it to you in a free consultation, or sends it by email." />
          <div className="mt-12">
            <InquiryWizard />
          </div>
        </div>
      </section>

      <section id="offices" className="bg-white py-20 md:py-28">
        <div className="container-grid">
          <SectionHeading index="02" eyebrow="Offices" title="Three offices, two continents." intro="Abuja is our head office. Our North America and Southern & Eastern Africa offices serve clients and partners abroad." />
          <div className="mt-12">
            <OfficeCards offices={offices} />
          </div>
        </div>
      </section>
    </>
  );
}
