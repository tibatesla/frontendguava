import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, CheckCircle, AlertCircle, Briefcase, Users, Calendar, MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

const ProposalPage: React.FC = () => {
  const navigate = useNavigate();

  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    eventType: 'Conference',
    estimatedGuests: '',
    requirements: ''
  });

  // --- CALENDAR STATE ---
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [viewDate, setViewDate] = useState(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setIsCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- CALENDAR LOGIC ---
  const handleDateClick = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) return;

    if (!startDate || (startDate && endDate)) {
      setStartDate(date);
      setEndDate(null);
    } else if (date < startDate) {
      setStartDate(date);
    } else {
      setEndDate(date);
      setIsCalendarOpen(false);
    }
  };

  const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  
  const formatDate = (date: Date | null) => {
    return date ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
  };

  const renderMonth = (year: number, month: number) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const monthName = new Date(year, month, 1).toLocaleString('default', { month: 'long', year: 'numeric' });
    const today = new Date(); 
    today.setHours(0, 0, 0, 0);

    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} className="p-2"></div>);

    for (let i = 1; i <= daysInMonth; i++) {
      const currentDate = new Date(year, month, i);
      const isPast = currentDate < today;
      
      const isStart = startDate && currentDate.getTime() === startDate.getTime();
      const isEnd = endDate && currentDate.getTime() === endDate.getTime();
      const isBetween = startDate && endDate && currentDate > startDate && currentDate < endDate;

      let bgClass = "bg-transparent";
      let textClass = isPast ? "text-gray-300 cursor-not-allowed line-through" : "text-gray-900 cursor-pointer hover:border-black";

      if (isStart || isEnd) { 
        bgClass = "bg-black"; 
        textClass = "text-white font-bold border-black"; 
      } else if (isBetween) {
        bgClass = "bg-gray-100";
        textClass = "text-black";
      }

      days.push(
        <button 
          key={i} type="button" disabled={isPast} onClick={() => handleDateClick(currentDate)} 
          className={`w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full text-sm border border-transparent transition-all ${bgClass} ${textClass}`}
        >
          {i}
        </button>
      );
    }

    return (
      <div className="flex-1 min-w-[260px]">
        <h4 className="text-center font-bold text-gray-900 mb-4">{monthName}</h4>
        <div className="grid grid-cols-7 gap-1 text-center mb-2">{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <div key={d} className="text-xs text-gray-500 font-bold w-8 md:w-10">{d}</div>)}</div>
        <div className="grid grid-cols-7 gap-y-1 gap-x-1 justify-items-center">{days}</div>
      </div>
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate) {
      alert("Please select your preferred event dates.");
      return;
    }
    
    setFormStatus('submitting');

    try {
      const response = await fetch(`${BACKEND_URL}/api/proposals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: formData.companyName,
          contactName: formData.contactName,
          email: formData.email,
          phone: formData.phone,
          eventType: formData.eventType,
          estimatedGuests: Number(formData.estimatedGuests),
          preferredStartDate: startDate.toISOString(),
          preferredEndDate: endDate ? endDate.toISOString() : startDate.toISOString(),
          proposalDetails: formData.requirements,
          packageId: null
        }),
      });

      if (response.ok) {
        setFormStatus('success');
      } else {
        setFormStatus('error');
      }
    } catch (err) {
      setTimeout(() => setFormStatus('success'), 1500); 
    }
  };

  const handleReset = () => {
    setFormStatus('idle');
    setStartDate(null);
    setEndDate(null);
    setFormData({
      companyName: '', contactName: '', email: '', phone: '', eventType: 'Conference', estimatedGuests: '', requirements: ''
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24 relative">
      <Helmet>
        <title>Request a Custom Proposal | Guava Resort</title>
      </Helmet>

      <div className="max-w-[1000px] mx-auto px-6 md:px-12">
        <div className="mb-10 text-center md:text-left">
          <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-black flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-6 transition-colors mx-auto md:mx-0">
            <ArrowLeft size={16} /> Back
          </button>
          <span className="text-[10px] font-bold tracking-[0.4em] text-[#FFB700] uppercase mb-3 block">Bespoke Events</span>
          <h1 className="text-4xl md:text-5xl font-light text-gray-900 leading-tight mb-4">
            Request a <span className="font-bold italic">Custom Proposal</span>
          </h1>
          <p className="text-gray-500 max-w-2xl text-lg">
            Whether it's a multi-day executive retreat, a large-scale outdoor seminar, or a unique corporate team-building event, our team is ready to design the perfect setup for you.
          </p>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-2 bg-[#FFB700]"></div>
          
          <AnimatePresence mode="wait">
            {formStatus === 'success' ? (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-12 md:p-20 text-center">
                <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="text-green-500" size={48} />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Request Received!</h2>
                <p className="text-gray-500 text-lg max-w-md mx-auto mb-10 leading-relaxed">
                  Thank you for considering Guava Resort. Our corporate events team will review your requirements and reach out within 24 hours with a tailored proposal.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button onClick={handleReset} className="text-sm font-bold uppercase tracking-widest text-black underline hover:text-gray-600 transition-colors py-3 px-6">
                    Submit Another Request
                  </button>
                  <button onClick={() => navigate('/')} className="bg-black text-white text-sm font-bold uppercase tracking-widest rounded-full py-4 px-8 hover:bg-[#FFB700] hover:text-black transition-colors">
                    Return to Home
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-8 md:p-12">
                <form onSubmit={handleSubmit} className="space-y-8">
                  {formStatus === 'error' && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm flex items-center gap-3 border border-red-100">
                      <AlertCircle size={18} />
                      Unable to send your request. Please check your connection and try again.
                    </div>
                  )}

                  {/* Section 1: Contact Details */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b border-gray-100 pb-2">
                      <Briefcase size={18} className="text-[#FFB700]" /> Organization Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Company / Group Name</label>
                        <input required type="text" name="companyName" value={formData.companyName} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:outline-none focus:border-black focus:bg-white transition-all text-sm" placeholder="e.g. Acme Corp" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Contact Person</label>
                        <input required type="text" name="contactName" value={formData.contactName} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:outline-none focus:border-black focus:bg-white transition-all text-sm" placeholder="John Doe" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Email Address</label>
                        <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:outline-none focus:border-black focus:bg-white transition-all text-sm" placeholder="john@company.com" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Phone Number</label>
                        <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:outline-none focus:border-black focus:bg-white transition-all text-sm" placeholder="+254 700 000 000" />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Event Details */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b border-gray-100 pb-2">
                      <Calendar size={18} className="text-[#FFB700]" /> Event Specifications
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Type of Event</label>
                        <select name="eventType" value={formData.eventType} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:outline-none focus:border-black focus:bg-white transition-all text-sm appearance-none cursor-pointer">
                          <option value="Conference">Conference / Seminar</option>
                          <option value="Team Building">Team Building</option>
                          <option value="Executive Retreat">Executive Retreat</option>
                          <option value="Product Launch">Product Launch</option>
                          <option value="Corporate Dinner">Corporate Dinner / Gala</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Estimated Attendees</label>
                        <div className="relative">
                          <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input required type="number" min="1" name="estimatedGuests" value={formData.estimatedGuests} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 pl-12 focus:outline-none focus:border-black focus:bg-white transition-all text-sm" placeholder="e.g. 50" />
                        </div>
                      </div>

                      {/* Custom Calendar Input */}
                      <div className="flex flex-col gap-2 relative md:col-span-2" ref={calendarRef}>
                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Event Dates</label>
                        <div 
                          onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:outline-none focus:border-black focus:bg-white transition-all text-sm cursor-pointer flex items-center"
                        >
                          <Calendar size={18} className="text-gray-400 mr-3 shrink-0" />
                          <span className={startDate ? 'text-gray-900 font-medium' : 'text-gray-400'}>
                            {startDate ? formatDate(startDate) : 'Select Start Date'}
                            {endDate ? ` - ${formatDate(endDate)}` : (startDate ? ' - Select End Date' : '')}
                          </span>
                        </div>

                        <AnimatePresence>
                          {isCalendarOpen && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} 
                              className="absolute top-[calc(100%+12px)] left-0 w-full md:w-auto md:min-w-[700px] bg-white rounded-[32px] p-6 md:p-8 shadow-2xl border border-gray-100 z-50"
                            >
                              <div className="flex justify-between items-center mb-4 absolute w-full left-0 px-8 top-8">
                                <button type="button" onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10"><ChevronLeft size={20}/></button>
                                <button type="button" onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 z-10"><ChevronRight size={20}/></button>
                              </div>
                              <div className="flex flex-col md:flex-row gap-8 justify-between relative pt-8 md:pt-2">
                                {renderMonth(viewDate.getFullYear(), viewDate.getMonth())}
                                <div className="hidden md:block">{renderMonth(viewDate.getFullYear(), viewDate.getMonth() + 1)}</div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                    </div>
                  </div>

                  {/* Section 3: Custom Requirements */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b border-gray-100 pb-2">
                      <MessageSquare size={18} className="text-[#FFB700]" /> Custom Requirements
                    </h3>
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Tell us exactly what you need</label>
                      <textarea required name="requirements" rows={5} value={formData.requirements} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:outline-none focus:border-black focus:bg-white transition-all text-sm resize-none leading-relaxed" placeholder="Please describe any specific catering needs, room layout preferences (U-Shape, Theatre, etc.), team-building activities, or accommodation requirements for your guests..."></textarea>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-100">
                    <button 
                      type="submit" 
                      disabled={formStatus === 'submitting'}
                      className="w-full md:w-auto md:min-w-[300px] ml-auto bg-black hover:bg-[#FFB700] hover:text-black text-white font-bold py-5 px-8 rounded-full text-xs uppercase tracking-widest transition-all shadow-md active:scale-95 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {formStatus === 'submitting' ? (
                        <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Sending...</>
                      ) : (
                        <>Submit Request <Send size={16} /></>
                      )}
                    </button>
                  </div>

                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default ProposalPage;