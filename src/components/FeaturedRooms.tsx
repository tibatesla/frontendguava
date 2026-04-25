import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMaximize, faArrowRight, faCircleNotch, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

interface Room {
  id: string;
  category: string;
  title: string;
  price: number;
  sqft: number;
  guests: number;
  bedType: 'Standard' | 'Twin';
  images: string[];
}

const FeaturedRooms: React.FC = () => {
  const [featuredRooms, setFeaturedRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

 useEffect(() => {
  const fetchFeaturedRooms = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/rooms`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': '69420' // Required for ngrok bypass
        },
      });

      // If ngrok or the server blocks the request, handle it gracefully
      if (!res.ok) {
        console.warn(`Fetch failed with status: ${res.status}`);
        throw new Error('Could not connect to the booking service.');
      }
      
      const responseData = await res.json();
      const roomsArray = responseData.data?.rooms || [];

      const topRooms: Room[] = roomsArray.slice(0, 3).map((room: any) => {
        const roomTitle = room.name || 'Luxury Suite';
        return {
          id: room.id || room._id,
          category: room.category || room.type || 'Standard', 
          title: roomTitle,
          price: parseFloat(room.pricePerNightKsh) || 0,
          sqft: room.sqft || 800,
          guests: room.capacity?.adults ? (room.capacity.adults + (room.capacity.children || 0)) : (room.maxGuests || 2),
          bedType: roomTitle.toLowerCase().includes('twin') ? 'Twin' : 'Standard',
          images: room.images && room.images.length > 0
            ? room.images.map((img: string) => img.startsWith('http') ? img : `${BACKEND_URL}${img}`)
            : []
        };
      });

      setFeaturedRooms(topRooms);
    } catch (err: any) {
      console.error("FeaturedRooms fetch error:", err);
      setError("Suites are currently unavailable.");
    } finally {
      setIsLoading(false);
    }
  };

  fetchFeaturedRooms();
}, []);

  return (
    <section className="bg-gray-50 py-24 px-6 md:px-12 lg:px-16">
      <div className="max-w-[1600px] mx-auto">
        
        <div className="mb-12 flex flex-col md:flex-row justify-between items-end gap-6">
          <div>
            <span className="mb-2 block text-[10px] font-bold tracking-[0.4em] text-yellow-600 uppercase">Curated Comfort</span>
            <h2 className="text-4xl md:text-5xl font-light text-gray-900">Featured <span className="font-bold italic">Suites</span></h2>
          </div>
          <Link to="/rooms" className="group flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-black transition-colors">
            Explore All Accommodations
            <FontAwesomeIcon icon={faArrowRight} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <FontAwesomeIcon icon={faCircleNotch} spin size="3x" className="mb-4 text-yellow-500" />
            <p className="text-sm font-bold uppercase tracking-widest">Loading Suites...</p>
          </div>
        ) : error ? (
           <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-200 shadow-sm">
             <FontAwesomeIcon icon={faExclamationTriangle} className="text-4xl text-yellow-500 mb-4" />
             <p className="text-gray-500">{error}</p>
           </div>
        ) : featuredRooms.length === 0 ? (
           <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-200 shadow-sm">
             <p className="text-gray-500">No featured suites are currently available.</p>
           </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {featuredRooms.map((room) => (
              <div key={room.id} className="bg-white rounded-[20px] overflow-hidden border border-gray-200 flex flex-col shadow-sm hover:shadow-md transition-all">
                
                {/* Image container */}
                <div className="relative h-56 w-full flex-shrink-0 bg-gray-100 group">
                  {room.images.length > 0 ? (
                    <img src={room.images[0]} alt={room.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <span className="flex items-center justify-center w-full h-full text-gray-400 text-sm">No Image Available</span>
                  )}
                  
                  {/* Price Pill */}
                  <div className="absolute bottom-3 right-3 z-20 bg-white px-3 py-1.5 rounded-md shadow-md text-gray-900 font-bold text-sm flex items-baseline gap-1 border border-gray-100">
                    Ksh {room.price.toLocaleString()} <span className="text-[10px] text-gray-500 font-normal uppercase">/Rate</span>
                  </div>

                  {/* Category Badge */}
                  <div className="absolute top-3 left-3 z-20 bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest shadow-sm">
                    {room.category}
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="text-lg font-bold text-gray-900 mb-3 truncate">{room.title}</h3>
                  
                  {/* Max Capacity Badge */}
                  <div className="inline-flex items-center border border-gray-200 bg-gray-50 rounded text-xs text-gray-600 px-3 py-1 mb-3 w-max font-medium">
                    Max Capacity: {room.guests} Pax
                  </div>

                  {/* Meta Info */}
                  <div className="text-[11px] text-gray-400 font-medium mb-4 flex items-center gap-2">
                    <FontAwesomeIcon icon={faMaximize} /> {room.sqft} FT²
                    <span>•</span>
                    {room.bedType}
                  </div>

                  {/* Footer Buttons */}
                  <div className="flex border-t border-gray-100 mt-auto pt-4">
                    <Link to={`/rooms/${room.id}`} className="flex-1 py-2 flex justify-center items-center gap-2 text-sm text-gray-600 font-medium hover:bg-gray-50 transition-colors border-r border-gray-100 rounded-l-md">
                      Details
                    </Link>
                    <Link to={`/rooms/${room.id}`} className="flex-1 py-2 flex justify-center items-center gap-2 text-sm text-black font-bold hover:bg-gray-50 transition-colors rounded-r-md">
                      View Rates
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedRooms;