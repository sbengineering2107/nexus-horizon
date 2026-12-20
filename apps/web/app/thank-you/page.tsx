import type { Metadata } from "next";
import Link from "next/link";
import { whatsappChatHref } from "@/lib/cta";
import { LeadConversion } from "@/components/leads/lead-conversion";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false, follow: false },
};

const FORMS = ["quick", "consultation", "calculator", "site-visit"] as const;

export default async function ThankYouPage({ searchParams }: { searchParams: Promise<{ form?: string }> }) {
  const raw = (await searchParams).form;
  const form = FORMS.find((f) => f === raw) ?? "quick";
  return (
    <div className="nh-wrap nh-section">
      <LeadConversion formType={form} />
      <div className="mx-auto max-w-2xl text-center">
        <svg viewBox="0 0 48 48" aria-hidden="true" className="mx-auto h-14 w-14">
          <circle cx="24" cy="24" r="22" fill="var(--color-navy)" />
          <path d="M14 24.5l7 7 13-14" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h1 className="t-h1 mt-6">Request received. An advisor will contact you.</h1>
        <p className="t-lead mt-4">
          We&apos;ve got your enquiry and will call you on the number you gave us. If it&apos;s urgent, message us on
          WhatsApp and we&apos;ll pick it up there.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href={whatsappChatHref("/contact")}
            target="_blank"
            rel="noopener"
            className="nh-btn nh-btn-primary"
          >
            WhatsApp us
          </a>
          <Link href="/blog" className="nh-btn nh-btn-secondary">
            Read our property guides
          </Link>
        </div>
      </div>
    </div>
  );
}
