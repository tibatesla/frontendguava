import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane, faPhone, faEnvelope, faMapMarkerAlt, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

const ContactPage: React.FC = () => {
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    subject: 'General Enquiry',
    message: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('sending');

    if (!BACKEND_URL) {
      console.error("Backend URL not configured");
      setTimeout(() => setFormStatus('error'), 500);
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/contact/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.fullName, 
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          timestamp: new Date().toISOString()
        }),
      });

      if (response.ok) {
        setFormStatus('sent');
        setFormData({ fullName: '', email: '', subject: 'General Enquiry', message: '' });
      } else {
        setFormStatus('error');
      }
    } catch (err) {
      console.error("Submission error:", err);
      setFormStatus('error');
    }
  };

  // --- AEO & GEO Structured Data (JSON-LD) ---
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "Resort",
    "name": "Guava Resort Butere",
    "url": "https://www.guavaresort.com/contact",
    "image": "https://www.guavaresort.com/images/resort-img/reception.webp",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Marama Central, Near St. Luke's ACK Church",
      "addressLocality": "Butere",
      "addressRegion": "Kakamega County",
      "addressCountry": "KE"
    },
    "telephone": "+254794518304",
    "email": "info@guavaresortbutere.com",
    "contactPoint": [
      {
        "@type": "ContactPoint",
        "telephone": "+254794518304",
        "contactType": "Reservations and Customer Service",
        "email": "info@guavaresortbutere.com",
        "availableLanguage": ["English", "Swahili"]
      }
    ]
  };

  return (
    <div className="min-h-screen bg-white pt-40 pb-24 px-6 md:px-16 lg:px-24">
      <Helmet>
        {/* Core SEO */}
        <title>Contact Us | Guava Resort Butere</title>
        <meta name="description" content="Get in touch with Guava Resort Butere for bookings, corporate events, and general inquiries. Call us at +254 794 518 304 or email info@guavaresortbutere.com." />
        <meta name="keywords" content="contact Guava Resort, Butere hotel bookings, Guava Resort phone number, Guava Resort email, Kakamega accommodation contact" />
        <link rel="canonical" href="https://www.guavaresort.com/contact" />

        {/* Open Graph / Social Media */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.guavaresort.com/contact" />
        <meta property="og:title" content="Contact Us | Guava Resort Butere" />
        <meta property="og:description" content="Reach out to Guava Resort Butere for your accommodation and conference needs." />
        <meta property="og:image" content="https://www.guavaresort.com/images/resort-img/reception.webp" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Contact Guava Resort" />
        <meta name="twitter:description" content="Get in touch for bookings, corporate events, and general inquiries." />
        <meta name="twitter:image" content="https://www.guavaresort.com/images/resort-img/reception.webp" />

        {/* Inject JSON-LD Schema Safely */}
        <script 
          type="application/ld+json" 
          dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }} 
        />
      </Helmet>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
        
        {/* LEFT: TEXT & INFO */}
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
          <span className="text-[10px] font-bold tracking-[0.4em] text-yellow-600 uppercase mb-4 block">Concierge</span>
          <h1 className="text-4xl md:text-6xl font-light text-gray-900 leading-tight mb-8">
            Let’s Plan Your <br /><span className="font-bold">Next Escape</span>
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed mb-12 max-w-md">
            Whether it’s a corporate retreat, a wedding, or a quiet weekend away, our team is ready to craft your perfect stay.
          </p>

          <div className="space-y-8">
            {[
              { icon: faPhone, label: 'Call Us', value: '+254 794 518 304' },
              { icon: faEnvelope, label: 'Email Enquiries', value: 'info@guavaresortbutere.com' },
              { icon: faMapMarkerAlt, label: 'Find Us', value: 'Butere, Kakamega County, Kenya' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-6 group">
                <div className="w-12 h-12 rounded-full border border-gray-100 flex items-center justify-center text-yellow-600 group-hover:bg-yellow-600 group-hover:text-white transition-all">
                  <FontAwesomeIcon icon={item.icon} />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-1">{item.label}</span>
                  <span className="text-gray-900 font-medium">{item.value}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* RIGHT: THE FORM */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-50 p-8 md:p-12 rounded-[2.5rem] border border-gray-100 shadow-sm"
        >
          {formStatus === 'sent' ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <FontAwesomeIcon icon={faPaperPlane} size="2x" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Message Sent</h3>
              <p className="text-gray-500">Our concierge will contact you shortly.</p>
              <button onClick={() => setFormStatus('idle')} className="mt-8 text-xs font-bold uppercase tracking-widest text-yellow-600 underline">Send Another</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {formStatus === 'error' && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl text-xs flex items-center gap-3 border border-red-100">
                  <FontAwesomeIcon icon={faExclamationTriangle} />
                  Unable to send message. Please try again or call us directly.
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Full Name</label>
                  <input 
                    name="fullName"
                    required 
                    type="text" 
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full bg-white border border-gray-200 rounded-2xl p-4 focus:outline-none focus:border-yellow-500 transition-all" 
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Email Address</label>
                  <input 
                    name="email"
                    required 
                    type="email" 
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-white border border-gray-200 rounded-2xl p-4 focus:outline-none focus:border-yellow-500 transition-all" 
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Subject</label>
                <select 
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full bg-white border border-gray-200 rounded-2xl p-4 focus:outline-none focus:border-yellow-500 transition-all appearance-none"
                >
                  <option>General Enquiry</option>
                  <option>Room Reservation</option>
                  <option>Corporate Event</option>
                  <option>Wedding / Photography</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Your Message</label>
                <textarea 
                  name="message"
                  required
                  rows={5} 
                  value={formData.message}
                  onChange={handleChange}
                  maxLength={1000}
                  className="w-full bg-white border border-gray-200 rounded-2xl p-4 focus:outline-none focus:border-yellow-500 transition-all resize-none"
                ></textarea>
              </div>
              <button 
                type="submit" 
                disabled={formStatus === 'sending'}
                className="w-full bg-black text-white py-5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-yellow-600 transition-all flex items-center justify-center gap-3 disabled:bg-gray-400"
              >
                {formStatus === 'sending' ? 'Sending...' : 'Send Inquiry'}
                <FontAwesomeIcon icon={faPaperPlane} />
              </button>
            </form>
          )}
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="max-w-7xl mx-auto mt-20 h-[450px] rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm"
      >
        <iframe
          title="Google Map location for Guava Resort Butere"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3288.460491842663!2d34.49759577396648!3d0.21231076417801767!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x177ff5d208adab35%3A0xc1a604cb16966b30!2sButere%20Guava%20Resort%20Ltd!5e1!3m2!1sen!2ske!4v1775207038023!5m2!1sen!2ske" 
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen={true}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
      </motion.div>
    </div>
  );
};

export default ContactPage;