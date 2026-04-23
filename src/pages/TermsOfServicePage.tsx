import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';

const TermsOfServicePage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // --- SEO & AEO Structured Data ---
  const generateTermsSchema = () => {
    const schema = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Terms of Service | Guava Resort Butere",
      "description": "Terms and conditions governing stays, conference bookings, and guest conduct at Guava Resort.",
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
        <title>Terms of Service | Guava Resort Butere</title>
        <meta name="description" content="Official Terms of Service for Guava Resort Butere. Review our policies on conference bookings, check-out times, and guest liability." />
        
        {/* OpenGraph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Terms of Service | Guava Resort Butere" />
        <meta property="og:description" content="Standardized terms for corporate and individual stays, including our 12:00 PM check-out policy." />
        <meta property="og:image" content="https://www.guavaresortbutere.com/images/hero/entrance.webp" />
        
        {/* Geo-tagging for Local SEO */}
        <meta name="geo.region" content="KE" />
        <meta name="geo.placename" content="Butere, Kakamega County" />
        
        <link rel="canonical" href="https://www.guavaresortbutere.com/terms-of-service" />
        <script type="application/ld+json">{generateTermsSchema()}</script>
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
              Legal Framework
            </span>
            <h1 className="text-4xl md:text-5xl font-light text-gray-900 mb-4">
              Terms of <span className="font-bold">Service</span>
            </h1>
            <p className="text-gray-500 text-sm">Last Updated: April 19, 2026</p>
          </div>

          <div className="space-y-8 text-gray-600 text-sm md:text-base leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">1. Agreement to Terms</h2>
              <p>
                By accessing our website and utilizing our booking services, you agree to be bound by these Terms of Service in accordance with the laws of Kenya. These terms apply to all guests, corporate clients, and visitors of Guava Resort Butere.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">2. Reservations and Payment</h2>
              <ul className="list-disc pl-5 space-y-3">
                <li><strong>Conference Packages:</strong> Bookings made using our standard conference packages require <strong>full payment</strong> at the time of reservation to secure the date and venue.</li>
                <li><strong>Custom Proposals:</strong> For bespoke events and custom setups, payment terms (including deposits) will be communicated directly by the resort administration during the proposal phase.</li>
                <li><strong>Payment Security:</strong> Financial transactions are processed via secure third-party gateways (PesaPal). We do not store sensitive card data on our servers.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">3. Check-In and Check-Out</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Check-in:</strong> Standard access begins at <strong>2:00 PM</strong>.</li>
                <li><strong>Check-out:</strong> Guests must vacate their rooms or conference spaces by <strong>12:00 PM (Noon)</strong>.</li>
                <li>Early arrivals or late departures are subject to availability and may incur additional fees.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">4. Guest Conduct & Liability</h2>
              <p className="mb-3">
                Guests are expected to maintain a respectful environment. We reserve the right to terminate service for behavior that disrupts resort operations or violates local laws.
              </p>
              <div className="bg-yellow-50 border-l-4 border-yellow-600 p-4 italic">
                <strong>Property Damage:</strong> Guests are strictly liable for any damage caused to resort property, including furniture, AV equipment, and fixtures. Any costs for repair or replacement will be charged to the guest or the booking organization.
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">5. Governing Law</h2>
              <p>
                These Terms shall be governed and construed in accordance with the laws of <strong>the Republic of Kenya</strong>. Any disputes arising from these terms shall be subject to the exclusive jurisdiction of the Kenyan courts.
              </p>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TermsOfServicePage;