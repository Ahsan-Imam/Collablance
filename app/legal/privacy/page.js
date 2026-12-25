export const metadata = {
  title: 'Privacy Policy — CollabLance',
  description: 'How CollabLance collects, uses, and protects your data. DPDPA 2023 compliant.',
}

export default function PrivacyPage() {
  return (
    <>
      <div className="legal-header">
        <p className="legal-updated">Last updated: December 2026</p>
        <h1 className="legal-title">Privacy Policy</h1>
        <p className="legal-subtitle">
          We take your privacy seriously. This policy explains what data we collect, 
          how we use it, and your rights under Indian law.
        </p>
      </div>

      <div className="legal-content">
        <div className="legal-section">
          <h2>1. Data We Collect</h2>
          <ul>
            <li><strong>Account data:</strong> Name, email address, password (hashed, never stored in plaintext)</li>
            <li><strong>Profile data:</strong> Skills, bio, location, hourly rate, portfolio URL, experience</li>
            <li><strong>Payment data:</strong> Processed via Razorpay — we do not store card numbers, UPI IDs, or payment credentials</li>
            <li><strong>Project data:</strong> Project descriptions, milestones, deliverables, files</li>
            <li><strong>Communication data:</strong> Messages sent within project chats</li>
            <li><strong>Rating data:</strong> Ratings and reviews given and received</li>
            <li><strong>Usage data:</strong> Page views, feature usage (via privacy-friendly analytics only)</li>
          </ul>
        </div>

        <div className="legal-section">
          <h2>2. How We Use Your Data</h2>
          <ul>
            <li><strong>Platform operation:</strong> Account management, authentication, authorization</li>
            <li><strong>Matching:</strong> Helping teams find relevant projects and vice versa</li>
            <li><strong>Payments:</strong> Processing milestone payments and split distributions via Razorpay</li>
            <li><strong>Reputation:</strong> Calculating and displaying ratings and reputation scores</li>
            <li><strong>Communication:</strong> Facilitating team chat within projects</li>
            <li><strong>Improvement:</strong> Analysing usage patterns to improve the platform</li>
          </ul>
        </div>

        <div className="legal-section">
          <h2>3. Data Sharing</h2>
          <p>We share your data only with the following third parties, and only as necessary:</p>
          <ul>
            <li><strong>Razorpay:</strong> For payment processing (governed by Razorpay&apos;s privacy policy)</li>
            <li><strong>Supabase:</strong> For data storage and authentication (data stored securely)</li>
            <li><strong>Google (Gemini API):</strong> For AI features. When you use the AI Assistant, an AI proposal draft or an AI split suggestion, the relevant project details and team members&apos; skills and experience are sent to generate the result (names are left out of drafts and split suggestions). Team Context cards, open project descriptions and freelancer skills and bios are also sent to be converted into a numeric form for search and matching</li>
            <li><strong>Chroma:</strong> Stores that numeric form, with record IDs, to power semantic search and team matching. The original text stays in our database</li>
            <li><strong>Anthropic (via Vercel AI Gateway):</strong> May be used in place of Google for AI features</li>
            <li><strong>Resend:</strong> For sending notification emails to your email address</li>
            <li><strong>Vercel:</strong> Hosts the website. If you choose &quot;Accept All&quot; on the cookie banner, Vercel Web Analytics records anonymous page views (page, referrer, country, device type) without cookies</li>
          </ul>
          <div className="legal-highlight">
            We never sell your data to third parties. Ever. No exceptions.
          </div>
        </div>

        <div className="legal-section">
          <h2>4. Data Retention</h2>
          <ul>
            <li>Active account data is retained for the lifetime of your account</li>
            <li>Project data is retained for <strong>3 years</strong> after project completion for dispute resolution purposes</li>
            <li>When you delete your account, your profile (name, bio, skills, location, links) and your email address are removed immediately, and you leave all your teams</li>
            <li>Records shared with other people (projects, messages, signed contracts, payments and reviews) are kept under &ldquo;Deleted user&rdquo; for the 3-year period above, so the other side keeps their records and disputes can still be resolved</li>
            <li>Unverified accounts are automatically deleted after 30 days</li>
            <li>The confirmation that your account was deleted is shown on screen when you delete it</li>
          </ul>
        </div>

        <div className="legal-section">
          <h2>5. Your Rights</h2>
          <p>Under the Digital Personal Data Protection Act 2023 (DPDPA) and applicable Indian law, you have the right to:</p>
          <ul>
            <li><strong>Access:</strong> Get a copy of your personal data. Use <strong>Download my data</strong> on your Profile page</li>
            <li><strong>Correction:</strong> Correct inaccurate personal data, by editing your Profile or contacting us</li>
            <li><strong>Deletion:</strong> Delete your account and personal data. Use <strong>Delete account</strong> on your Profile page</li>
            <li><strong>Grievance redressal:</strong> File a complaint with our Data Protection Officer</li>
          </ul>
          <p>
            To exercise any of these rights, contact us at{' '}
            <a href="mailto:privacy@collablance.in">privacy@collablance.in</a>.
          </p>
        </div>

        <div className="legal-section">
          <h2>6. Cookies</h2>
          <p>
            We use essential and optional cookies. For full details, see our{' '}
            <a href="/legal/cookies">Cookie Policy</a>.
          </p>
        </div>

        <div className="legal-section">
          <h2>7. DPDPA Compliance</h2>
          <div className="legal-highlight">
            CollabLance is committed to full compliance with India&apos;s Digital Personal 
            Data Protection Act 2023 (DPDPA). We process personal data only with valid 
            consent, for legitimate purposes, and with appropriate security measures.
          </div>
        </div>

        <div className="legal-section">
          <h2>8. Security</h2>
          <p>
            We implement industry-standard security measures including encrypted 
            connections (HTTPS), hashed passwords, row-level security on all database 
            tables, and regular security audits. Despite our best efforts, no method 
            of transmission over the internet is 100% secure.
          </p>
        </div>

        <div className="legal-contact">
          <h3>Privacy Requests</h3>
          <p>
            For any privacy-related requests or questions, contact our Data Protection Officer at{' '}
            <a href="mailto:privacy@collablance.in">privacy@collablance.in</a>
          </p>
          <p>CollabLance, Pune, Maharashtra, India</p>
        </div>
      </div>
    </>
  )
}
