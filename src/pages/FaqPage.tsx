import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ChevronDown, Search, X } from 'lucide-react';

// --- FAQ DATA STRUCTURE ---
const faqCategories = [
  {
    category: "Location & Travel",
    items: [
      { q: "Where exactly is Guava Resort located?", a: "Guava Resort is situated in the prestigious Marama Central area of Butere, Kakamega County, in Western Kenya. We are located just 580 meters from St. Luke's ACK Church." },
      { q: "How do I get to the resort from Kisumu International Airport?", a: "We are approximately a 1.5 to 2-hour scenic drive from Kisumu International Airport. We can arrange private airport transfers upon request. Please contact our front desk at least 48 hours before your arrival." },
      { q: "Is there secure parking available on-site?", a: "Yes, we offer complimentary, 24/7 secure gated parking for all our registered guests and event attendees." }
    ]
  },
  {
    category: "Accommodation & Amenities",
    items: [
      { q: "Do you have reliable internet for remote work?", a: "Absolutely. We are optimized for business travelers. In addition to property-wide high-speed Wi-Fi, our boutique suites uniquely feature dedicated wired LAN connections." },
      { q: "What are the check-in and check-out times?", a: "Standard check-in begins at 2:00 PM, and check-out is by 12:00 PM (Noon). If you require early check-in or late check-out, please let us know." },
      { q: "Is the resort family-friendly and is there a pool?", a: "Yes, families are warmly welcomed! We offer a secure environment and feature a dedicated children's swimming pool for our younger guests." },
      { q: "What is the minimum age to check-in?", a: "The minimum age to check-in and register for a room is 18 years old." }
    ]
  },
  {
    category: "Dining & Culinary",
    items: [
      { q: "Is breakfast included in the room rate?", a: "No, breakfast is not included in the standard room rate. However, a full-service English Breakfast and other à la carte options are available for purchase daily at the Guava Tree Cafe." },
      { q: "Do you accommodate special dietary restrictions?", a: "Yes. Our Executive Chef can accommodate vegetarian, vegan, gluten-free, and halal diets. Please inform us of any preferences when booking." },
      { q: "Is the restaurant open to non-guests?", a: "Yes, the Guava Tree Cafe and our main dining areas are open to the public for breakfast, lunch, and dinner." }
    ]
  },
  {
    category: "Corporate & Events",
    items: [
      { q: "Do you host corporate conferences?", a: "Yes, we specialize in corporate hospitality. We have fully equipped boardrooms with modern AV equipment, projectors, and catering packages." },
      { q: "Can I book the entire resort for a private event?", a: "Yes. Because we operate on a micro-resort model, booking the entire property for private weddings or exclusive corporate retreats is highly recommended." }
    ]
  },
  {
    category: "Policies & Payments",
    items: [
      { q: "What is your cancellation policy?", a: "We offer free cancellation up to 48 hours before your scheduled check-in date for a full refund." },
      { q: "What payment methods do you accept?", a: "We accept all major Credit/Debit cards (Visa, Mastercard), M-PESA mobile money, and secure online payment gateways." },
      { q: "Are pets allowed at the resort?", a: "No, pets are strictly not allowed on the resort premises to ensure the comfort and safety of all our guests." }
    ]
  }
];

// --- SEO & AEO STRUCTURED DATA ---
const generateFAQSchema = () => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqCategories.flatMap(category => 
      category.items.map(item => ({
        "@type": "Question",
        "name": item.q,
        "acceptedAnswer": { "@type": "Answer", "text": item.a }
      }))
    )
  };
  return JSON.stringify(schema).replace(/</g, '\\u003c');
};

const FAQItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-2xl mb-4 bg-white overflow-hidden transition-all duration-300 hover:border-gray-300 shadow-sm">
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center p-5 md:p-6 text-left focus:outline-none">
        <span className="text-base md:text-lg font-bold text-gray-900 pr-4">{question}</span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }} className="shrink-0 bg-gray-50 p-2 rounded-full">
          <ChevronDown className={`w-5 h-5 ${isOpen ? 'text-[#FFB700]' : 'text-gray-500'}`} />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="p-5 md:p-6 pt-0 text-gray-600 leading-relaxed text-sm md:text-base border-t border-gray-100">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FaqPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCategories = faqCategories.map(category => {
    const filteredItems = category.items.filter(item => 
      item.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.a.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return { ...category, items: filteredItems };
  }).filter(category => category.items.length > 0);

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24">
      <Helmet>
        <title>Frequently Asked Questions | Guava Resort Butere</title>
        <meta name="description" content="Find answers to common questions about Guava Resort Butere, including our location, amenities, children's pool, and reservation policies." />
        <meta name="keywords" content="Guava Resort FAQ, Butere resort questions, Kakamega hotel policies, Guava resort check-in time, children's pool Butere" />
        
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Guava Resort Butere" />
        <meta property="og:url" content="https://www.guavaresortbutere.com/faq" />
        <meta property="og:title" content="Frequently Asked Questions | Guava Resort" />
        <meta property="og:description" content="Find answers to common questions about Guava Resort Butere, including our location, amenities, and reservation policies." />
        <meta property="og:image" content="https://www.guavaresortbutere.com/images/hero/entrance.webp" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Guava Resort Entrance" />
        
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://www.guavaresortbutere.com/faq" />
        <meta name="twitter:title" content="Frequently Asked Questions | Guava Resort" />
        <meta name="twitter:description" content="Find answers to common questions about Guava Resort Butere, including check-in times, amenities, and policies." />
        <meta name="twitter:image" content="https://www.guavaresortbutere.com/images/hero/entrance.webp" />
        
        <meta name="geo.region" content="KE" />
        <meta name="geo.placename" content="Butere, Kakamega County" />
        
        <link rel="canonical" href="https://www.guavaresortbutere.com/faq" />
        <script type="application/ld+json">{generateFAQSchema()}</script>
      </Helmet>

      <main className="max-w-4xl mx-auto px-6 md:px-12">
        <div className="text-center mb-12">
          <span className="text-[10px] font-bold tracking-[0.4em] text-[#FFB700] uppercase mb-3 block">Knowledge Base</span>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-6">
            Frequently Asked <span className="italic font-light">Questions</span>
          </h1>
          
          <div className="max-w-2xl mx-auto relative mt-8">
            <div className="relative flex items-center">
              <Search className="absolute left-6 text-gray-400 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Search for an answer..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-gray-200 text-gray-900 px-14 py-5 rounded-full shadow-lg outline-none focus:border-black transition-all text-base"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-6 text-gray-400 hover:text-black">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-12">
          {filteredCategories.length > 0 ? (
            filteredCategories.map((category, index) => (
              <section key={index} className="scroll-mt-32">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <div className="w-8 h-1 bg-[#FFB700] rounded-full"></div>
                  {category.category}
                </h2>
                <div className="space-y-4">
                  {category.items.map((item, i) => (
                    <FAQItem key={i} question={item.q} answer={item.a} />
                  ))}
                </div>
              </section>
            ))
          ) : (
            <div className="text-center py-20">
              <p className="text-xl text-gray-500 font-medium">No results found for "{searchQuery}"</p>
              <button onClick={() => setSearchQuery('')} className="mt-4 text-[#FFB700] font-bold underline">Clear search</button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default FaqPage;