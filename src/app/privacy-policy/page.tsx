import type { Metadata } from "next";
import Link from "next/link";
import { getSettingsMap } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettingsMap().catch(() => ({}) as Record<string, string>);
  const name = s["brand.name"] || "Yumpass";
  return {
    title: `Privacy Policy — ${name}`,
    description: `Privacy Policy for ${name} user application and web platform.`,
  };
}

export default async function PrivacyPolicyPage() {
  const s = await getSettingsMap().catch(() => ({}) as Record<string, string>);
  const brandName = s["brand.name"] || "Yumpass";
  const brandSlogan = s["brand.slogan"] || "AI Photo & Image Processing";
  const lastUpdated = "July 28, 2026";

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
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-fg-0">Privacy Policy</h1>
          <p className="mt-3 text-sm text-fg-3">
            Effective Date: {lastUpdated} &nbsp;•&nbsp; Applicable to {brandName} Web &amp; Mobile Applications
          </p>
        </div>

        <div className="space-y-10 text-[15px] leading-relaxed text-fg-1">
          {/* Introduction */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">1. Introduction</h2>
            <p>
              Welcome to <strong>{brandName}</strong>. Your privacy is critically important to us. This Privacy Policy
              explains how we collect, use, store, share, and protect your personal information when you use our mobile
              applications, web platform, and related services (collectively, the &quot;Service&quot;).
            </p>
            <p>
              By accessing or using {brandName}, you agree to the collection and use of information in accordance with
              this Privacy Policy. If you do not agree with any part of this policy, please do not use our Service.
            </p>
          </section>

          {/* Information We Collect */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">2. Information We Collect</h2>
            <p>We collect several types of information from and about users of our Service:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-fg-2">
              <li>
                <strong className="text-fg-0">Account Information:</strong> When you register an account, we may collect your name, email address, password hash, and profile details.
              </li>
              <li>
                <strong className="text-fg-0">User Content &amp; Media:</strong> Photos, images, and visual assets you upload, edit, process, or save using our AI photo editing features.
              </li>
              <li>
                <strong className="text-fg-0">Usage &amp; Performance Data:</strong> Information about how you interact with our features, project history, credit usage, and application activity logs.
              </li>
              <li>
                <strong className="text-fg-0">Device &amp; Technical Information:</strong> IP address, device type, operating system version, browser type, unique device identifiers, and push notification tokens.
              </li>
              <li>
                <strong className="text-fg-0">Payment Data:</strong> Billing details and transaction records processed securely via third-party payment providers (e.g. Stripe, Razorpay). We do not store complete credit card details on our servers.
              </li>
            </ul>
          </section>

          {/* How We Use Your Information */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">3. How We Use Your Information</h2>
            <p>We utilize the collected data for the following purposes:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-fg-2">
              <li>To provide, operate, and maintain {brandName} AI image editing tools and core features.</li>
              <li>To process user-submitted images and generate requested AI edits, enhancements, and transformations.</li>
              <li>To manage user accounts, authenticate logins, and handle subscription billing/credits.</li>
              <li>To send essential transactional notifications, security alerts, and system updates.</li>
              <li>To monitor, analyze, and optimize application performance, stability, and user experience.</li>
              <li>To enforce our Terms of Service and protect against fraud, abuse, or unauthorized access.</li>
            </ul>
          </section>

          {/* Data Sharing & Third Parties */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">4. Data Sharing &amp; Third-Party Services</h2>
            <p>
              We do not sell, rent, or trade your personal information to third parties. We may share data only with trusted third-party service providers who assist us in operating our platform:
            </p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-fg-2">
              <li>
                <strong className="text-fg-0">AI Processing Services:</strong> Machine learning algorithms and API providers used solely for processing your photo edit requests.
              </li>
              <li>
                <strong className="text-fg-0">Cloud Storage &amp; Hosting:</strong> Secure cloud infrastructure providers for storing project files and server backups.
              </li>
              <li>
                <strong className="text-fg-0">Payment Processors:</strong> PCI-compliant payment gateways to complete financial transactions securely.
              </li>
              <li>
                <strong className="text-fg-0">Legal Compliance:</strong> When required by applicable law, regulation, legal process, or governmental request.
              </li>
            </ul>
          </section>

          {/* Storage & Data Security */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">5. Data Retention &amp; Security</h2>
            <p>
              We implement industry-standard administrative, technical, and physical security measures to safeguard your personal data and uploaded images against unauthorized access, loss, or alteration.
            </p>
            <p>
              We retain your account data and project files for as long as your account remains active or as needed to provide you with our services. You can delete your project assets or account at any time.
            </p>
          </section>

          {/* User Rights & Data Deletion */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">6. Your Rights &amp; Choices</h2>
            <p>Depending on your jurisdiction, you have the following rights regarding your data:</p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-fg-2">
              <li><strong className="text-fg-0">Access &amp; Export:</strong> Request a copy of the personal information we hold about you.</li>
              <li><strong className="text-fg-0">Rectification:</strong> Request correction of inaccurate or incomplete profile data.</li>
              <li><strong className="text-fg-0">Account Deletion:</strong> Delete your account and associated project history directly in settings or by contacting support.</li>
              <li><strong className="text-fg-0">Opt-Out:</strong> Unsubscribe from promotional email communications at any time.</li>
            </ul>
          </section>

          {/* Children's Privacy */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">7. Children&apos;s Privacy</h2>
            <p>
              Our Service is not directed to individuals under the age of 13 (or 16 in certain jurisdictions). We do not knowingly collect personal information from children. If you become aware that a child has provided us with personal data, please contact us immediately so we can remove such information.
            </p>
          </section>

          {/* Changes to Privacy Policy */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">8. Updates to This Policy</h2>
            <p>
              We may update this Privacy Policy periodically to reflect changes in our practices, legal requirements, or service features. We will notify users of material changes by updating the &quot;Effective Date&quot; above and displaying a notification on our platform.
            </p>
          </section>

          {/* Contact Us */}
          <section className="space-y-3 pt-4 border-t border-line">
            <h2 className="text-xl font-semibold text-fg-0 tracking-tight">9. Contact Us</h2>
            <p>
              If you have any questions, concerns, or data deletion requests regarding this Privacy Policy, please contact us at:
            </p>
            <div className="p-4 rounded-xl bg-bg-1 border border-line space-y-1 text-sm text-fg-2">
              <p><strong className="text-fg-0">{brandName} Support &amp; Privacy Team</strong></p>
              <p>Email: <a href="mailto:privacy@yumpass.ai" className="text-accent underline">privacy@yumpass.ai</a></p>
              <p>Website: <Link href="/" className="text-accent underline">https://yumpass.ai</Link></p>
            </div>
          </section>
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="border-t border-line bg-bg-1 py-8 text-center text-xs text-fg-3">
        <div className="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} {brandName}. All rights reserved.</p>
          <div className="flex items-center gap-6 text-fg-2">
            <Link href="/" className="hover:text-fg-0">Home</Link>
            <Link href="/privacy-policy" className="hover:text-fg-0 font-medium text-accent">Privacy Policy</Link>
            <Link href="/terms-of-service" className="hover:text-fg-0">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
