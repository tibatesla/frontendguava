import React from 'react';
import { Helmet } from 'react-helmet-async';
import Hero from '../components/Hero';
import FeaturedRooms from '../components/FeaturedRooms';
import AmenitiesSection from '../components/AmenitiesSection';
import OffersAndEvents from '../components/OffersAndEvents';
import TestimonialsSection from '../components/TestimonialsSection';
import ConferenceFeature from '../components/ConferenceFeature';

const HomePage: React.FC = () => {
  // Professional JSON-LD Schema Markup for Google Search Rich Results (SEO, AEO, GEO)
  const hotelSchema = {
    "@context": "https://schema.org",
    "@type": "Resort",
    "name": "Guava Resort Butere",
    "description": "A refined micro-resort offering premium boutique accommodation, corporate conference facilities, and exquisite dining in Western Kenya.",
    "url": "https://www.guavaresort.com/",
    "image": "https://www.guavaresort.com/images/resort-img/aerial-of-entrance.webp",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Butere",
      "addressRegion": "Kakamega County",
      "addressCountry": "KE"
    },
    "starRating": {
      "@type": "Rating",
      "ratingValue": "3.0"
    },
    "priceRange": "$$"
  };

  return (
    <>
      <Helmet>
        {/* Preload LCP Image */}
        <link rel="preload" as="image" href={`${import.meta.env.VITE_IMAGEKIT_URL}/images/pool/guest-floating-kidspool.webp?tr=w-1920,q-80`} />
        
        {/* Core SEO */}
        <title>Guava Resort Butere | Premium Boutique Accommodation</title>
        <meta name="description" content="Experience refined luxury at Guava Resort Butere. Offering premium suites, corporate conference facilities, and exquisite dining in Western Kenya." />
        <meta name="keywords" content="Guava Resort Butere, boutique hotel Kakamega, conference facilities Butere, luxury accommodation Western Kenya, Guava Tree Cafe" />
        <link rel="canonical" href="https://www.guavaresort.com/" />

        {/* Open Graph / Social Media (WhatsApp, Facebook, LinkedIn) */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.guavaresort.com/" />
        <meta property="og:title" content="Guava Resort Butere | Premium Accommodation" />
        <meta property="og:description" content="Experience refined luxury at Guava Resort Butere. Premium suites, conferences, and dining." />
        <meta property="og:image" content="https://www.guavaresort.com/images/resort-img/aerial-of-entrance.webp" />
        <meta property="og:site_name" content="Guava Resort Butere" />

        {/* Twitter (X) Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Guava Resort Butere" />
        <meta name="twitter:description" content="Premium boutique accommodation and corporate facilities in Western Kenya." />
        <meta name="twitter:image" content="https://www.guavaresort.com/images/resort-img/aerial-of-entrance.webp" />

        {/* Inject JSON-LD Schema Safely */}
        <script 
          type="application/ld+json" 
          dangerouslySetInnerHTML={{ __html: JSON.stringify(hotelSchema) }} 
        />
      </Helmet>

      {/* Visually hidden H1 for SEO since the Hero uses H2s for the slider */}
      <h1 className="sr-only">Guava Resort Butere: Luxury Boutique Hotel & Conference Center</h1>

      <Hero />
      <OffersAndEvents />
      <FeaturedRooms />
      <AmenitiesSection />
      <ConferenceFeature />
      <TestimonialsSection />
    </>
  );
};

export default HomePage;