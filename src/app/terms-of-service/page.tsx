import type { Metadata } from "next";
import Link from "next/link";
import { getSettingsMap } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettingsMap().catch(() => ({}) as Record<string, string>);
  const name = s["brand.name"] || "Yumpass";
  return {
    title: `Terms of Service — ${name}`,
    description: `Terms of Service and user agreement for ${name} platform and services.`,
  };
}

export default async function TermsOfServicePage() {
  const s = await getSettingsMap().catch(() => ({}) as Record<string, string>);
  const brandName = s["brand.name"] || "Yumpass";
  const brandSlogan = s["brand.slogan"] || "AI Photo & Image Processing";
  const lastUpdated = "October 21, 2026";

  return (
    <div className="min-h-screen bg-bg-0 text-fg-0 font-sans selection:bg-accent selection:text-white">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-50 bg-bg-1/80 backdrop-blur-md border-b border-line">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center font-bold text-white shadow-sm transition-transform group-hover:scale-105">
              {brandName.charAt(0)}
            </div>
            <div>
              <span className="font-semibold text-[15px] tracking-tight block leading-tight">{brandName}</span>
              <span className="text-[11px] text-fg-3 block leading-none">{brandSlogan}</span>
            </div>
          </Link>

          <Link
            href="/"
            className="text-[13px] font-medium text-fg-2 hover:text-fg-0 px-3.5 py-1.5 rounded-md border border-line hover:border-line-2 bg-bg-2/50 hover:bg-bg-2 transition-all"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-12 sm:py-16">
        <div className="mb-10 pb-8 border-b border-line">
          <div className="inline-block px-3 py-1 text-[12px] font-medium text-accent bg-accent/10 rounded-full mb-3">
            Legal & Compliance
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-fg-0">Terms of Service</h1>
          <p className="mt-3 text-sm text-fg-3">
            Effective Date: {lastUpdated} &nbsp;•&nbsp; Applicable to {brandName} Web &amp; Mobile Applications
          </p>
        </div>

        <div className="space-y-10 text-[15px] leading-relaxed text-fg-1">
          {/* 1. Agreement to Terms */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">1. Acceptance of Terms</h2>
            <p>
              By accessing or using the services, websites, and applications provided by <strong>{brandName}</strong> (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;),
              you agree to be bound by these Terms of Service (&quot;Terms&quot;). If you do not agree to these Terms, please do not use or access our services.
            </p>
          </section>

          {/* 2. User Accounts */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">2. User Accounts and Eligibility</h2>
            <p>
              You must be at least 13 years of age (or the minimum legal age in your country) to create an account. By registering, you warrant that:
            </p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-fg-2">
              <li>All information provided during registration is accurate and up to date.</li>
              <li>You are responsible for safeguarding your login credentials and passwords.</li>
              <li>You are responsible for all activities that occur under your account.</li>
            </ul>
          </section>

          {/* 3. Acceptable Use Policy */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">3. Acceptable Use Policy</h2>
            <p>When using {brandName}, you agree NOT to:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-fg-2">
              <li>Generate, upload, or distribute illegal, abusive, infringing, defamatory, hateful, or harmful content.</li>
              <li>Process content depicting non-consensual sexual material, violence, or unlawful acts.</li>
              <li>Attempt to reverse-engineer, decompile, scrape, or disrupt our infrastructure and AI services.</li>
              <li>Abuse or bypass credit systems, trial limitations, or rate limits.</li>
              <li>Violate any applicable local, national, or international laws or regulations.</li>
            </ul>
          </section>

          {/* 4. AI Generations & Content Ownership */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">4. Intellectual Property &amp; Content Rights</h2>
            <p>
              <strong className="text-fg-0">Your Content:</strong> You retain ownership of the photos, media, and text prompts you upload to the platform.
              You grant {brandName} a limited license to host, process, and display your content solely to provide the services requested.
            </p>
            <p>
              <strong className="text-fg-0">AI Generated Content:</strong> Subject to your compliance with these Terms and applicable copyright laws, you are free to use your generated outputs for personal or commercial purposes.
            </p>
            <p>
              <strong className="text-fg-0">Platform Property:</strong> The {brandName} platform, brand trademarks, logos, UI designs, code, and APIs are the exclusive property of {brandName} and its licensors.
            </p>
          </section>

          {/* 5. Subscriptions, Credits & Payments */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">5. Credits, Subscriptions &amp; Billing</h2>
            <p>
              Features on {brandName} may consume credits or require an active subscription.
            </p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-fg-2">
              <li>All payments are processed securely through authorized third-party payment providers.</li>
              <li>Credits and subscriptions are non-transferable and, unless required by law, non-refundable once consumed.</li>
              <li>We reserve the right to alter pricing, credit structures, or subscription models with reasonable notice.</li>
            </ul>
          </section>

          {/* 6. Disclaimers & Limitations of Liability */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">6. Disclaimers &amp; Limitation of Liability</h2>
            <p>
              Our services are provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis without warranties of any kind. AI models may occasionally produce unexpected, inaccurate, or unintended outputs.
            </p>
            <p>
              To the maximum extent permitted by law, {brandName} shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use the service.
            </p>
          </section>

          {/* 7. Termination */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">7. Termination</h2>
            <p>
              We reserve the right to suspend or terminate your account and access to the Service at our sole discretion, without prior notice, if you breach these Terms or engage in harmful activities.
            </p>
          </section>

          {/* 8. Modifications to Terms */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">8. Changes to Terms</h2>
            <p>
              We may revise these Terms of Service periodically. Continued use of {brandName} after changes are posted constitutes your acceptance of the revised terms.
            </p>
          </section>

          {/* 9. Contact */}
          <section className="space-y-3 pt-4 border-t border-line">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">9. Contact Information</h2>
            <p>
              If you have any questions or inquiries regarding these Terms of Service, please reach out to us:
            </p>
            <div className="p-4 rounded-xl bg-bg-1 border border-line space-y-1 text-sm text-fg-2">
              <p><strong className="text-fg-0">{brandName} Support &amp; Legal Team</strong></p>
              <p>Email: <a href="mailto:support@yumpass.ai" className="text-accent underline">support@yumpass.ai</a></p>
              <p>Website: <Link href="/" className="text-accent underline">https://yumpass.ai</Link></p>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-line bg-bg-1 py-8 text-center text-xs text-fg-3">
        <div className="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} {brandName}. All rights reserved.</p>
          <div className="flex items-center gap-6 text-fg-2">
            <Link href="/" className="hover:text-fg-0">Home</Link>
            <Link href="/privacy-policy" className="hover:text-fg-0">Privacy Policy</Link>
            <Link href="/terms-of-service" className="hover:text-fg-0 font-medium text-accent">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
