import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';

const PrivacyPolicyPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // --- SEO & AEO Structured Data ---
  const generatePolicySchema = () => {
    const schema = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Privacy Policy | Guava Resort Butere",
      "description": "Our commitment to protecting your personal data in compliance with the Kenya Data Protection Act.",
      "publisher": {
        "@type": "Hotel",
        "name": "Guava Resort Butere"
      }
    };
    return JSON.stringify(schema).replace(/</g, '\\u003c');
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24">
      <Helmet>
        <title>Privacy Policy | Guava Resort Butere</title>
        <meta name="description" content="Read the Guava Resort Butere privacy policy. We are committed to protecting your personal data under the Kenya Data Protection Act (2019)." />
        
        {/* OpenGraph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Privacy Policy | Guava Resort Butere" />
        <meta property="og:description" content="Learn how we protect your data, our use of cookies, and your rights under the Kenya Data Protection Act." />
        <meta property="og:image" content="https://www.guavaresortbutere.com/images/hero/entrance.webp" />
        
        {/* Geo-tagging for Local SEO */}
        <meta name="geo.region" content="KE" />
        <meta name="geo.placename" content="Butere, Kakamega County" />
        
        <link rel="canonical" href="https://www.guavaresortbutere.com/privacy-policy" />
        <script type="application/ld+json">{generatePolicySchema()}</script>
      </Helmet>

      <div className="max-w-4xl mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 md:p-16"
        >
          <div className="mb-12 border-b border-gray-100 pb-8">
            <span className="text-[10px] font-bold tracking-[0.3em] text-yellow-600 uppercase mb-4 block">
              Legal Framework: Kenya DPA 2019
            </span>
            <h1 className="text-4xl md:text-5xl font-light text-gray-900 mb-4">
              Privacy <span className="font-bold">Policy</span>
            </h1>
            <p className="text-gray-500 text-sm">Last Updated: April 19, 2026</p>
          </div>

          <div className="space-y-10 text-gray-600 text-sm md:text-base leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">1. Introduction</h2>
              <p>
                Guava Resort Butere ("we", "our", or "us") is committed to protecting the privacy and security of your personal data. This policy outlines our practices regarding the collection, use, and disclosure of your information in strict compliance with the <strong>Kenya Data Protection Act (2019)</strong>.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">2. Data We Collect</h2>
              <ul className="list-disc pl-5 space-y-3">
                <li><strong>Identity & Contact:</strong> Full name, national ID/Passport number (at check-in), email address, and phone number.</li>
                <li><strong>Transaction Data:</strong> Details of your bookings, stay dates, and conference requirements.</li>
                <li><strong>Technical Data:</strong> Anonymous session IDs, browser type, and interaction stages (e.g., room views, booking starts).</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">3. Cookies & Tracking Technology</h2>
              <p className="mb-3">
                Our website utilizes a custom, anonymous tracking system (<code>analytics.ts</code>) and <code>localStorage</code> to improve your experience.
              </p>
              <ul className="list-disc pl-5 space-y-2 italic text-gray-500">
                <li>We use an <code>anon_lead_id</code> to track progress through the booking funnel.</li>
                <li>We do not use third-party marketing pixels (like Meta Pixel or Google Analytics).</li>
                <li>All tracking is used solely for functional improvements and system performance.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">4. Payment Processing</h2>
              <p>
                Payment processing is handled externally by <strong>PesaPal</strong>. Guava Resort does not store your credit card or full bank details on our servers. Your financial information is protected by PesaPal's secure, encrypted payment gateway.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">5. Data Retention & Your Rights</h2>
              <p className="mb-3">
                Under the Kenya Data Protection Act, you have the right to access, correct, or delete your data.
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Retention:</strong> We retain your personal data only for as long as necessary to provide our services, unless a longer period is required for tax or legal audits.</li>
                <li><strong>Deletion:</strong> We will erase your personal data upon your explicit request, provided there are no outstanding legal obligations to retain it.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">6. Contact for Data Requests</h2>
              <p>
                To exercise your right to data deletion or to ask questions about our privacy practices, please contact our Data Protection Office:
              </p>
              <div className="mt-4 bg-gray-50 p-6 rounded-xl border border-gray-100">
                <p className="font-bold text-gray-900">Guava Resort Butere</p>
                <p>Email: <a href="mailto:info@guavaresortbutere.com" className="text-yellow-600 hover:underline">info@guavaresortbutere.com</a></p>
                <p>Phone: <a href="tel:+254794518304" className="text-yellow-600 hover:underline">+254 794 518 304</a></p>
              </div>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;