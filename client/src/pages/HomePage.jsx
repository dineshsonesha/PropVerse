import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Users, Building, ChevronRight, Star, ArrowRight, Home, Briefcase, Key } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import Swal from 'sweetalert2';
import { motion } from 'framer-motion';

const fadeInUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: 0.7, ease: "easeOut" }
};

const CITIES = [
  { name: 'Mumbai', img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=600' },
  { name: 'Delhi', img: '/delhi.png' },
  { name: 'Bangalore', img: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&q=80&w=600' },
  { name: 'Hyderabad', img: '/hyderabad.png' },
  { name: 'Chennai', img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600' },
  { name: 'Pune', img: '/pune.png' },
  { name: 'Kolkata', img: 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&q=80&w=600' },
  { name: 'Ahmedabad', img: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=600' }
];


const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tab, setTab] = useState('buy');
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeatured();
  }, []);

  const fetchFeatured = async () => {
    try {
      const res = await api.get('/properties?isPremium=true&limit=6');
      setFeaturedProperties(res.data.properties || []);
    } catch {
      // Use empty state
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      Swal.fire({ icon: 'warning', title: 'Enter a city or locality', background: '#111827', color: '#F9FAFB', confirmButtonColor: '#2563EB', timer: 2000, showConfirmButton: false });
      return;
    }
    navigate(`/properties?listingType=${tab}&search=${encodeURIComponent(searchQuery)}`);
  };

  const handleShortlist = async (propertyId) => {
    if (!user) { navigate('/login'); return; }
    try {
      await api.post('/shortlist/toggle', { propertyId });
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Error', text: e.response?.data?.message || 'Failed', background: '#111827', color: '#F9FAFB', confirmButtonColor: '#2563EB' });
    }
  };

  return (
    <div className="min-h-screen">
      {/* ─── Hero ─────────────────────────────────────────────────── */}
      <section className="relative bg-cover bg-center overflow-hidden" style={{ backgroundImage: 'url(/hero.png)' }}>
        {/* Dark overlay for beautiful readability */}
        <div className="absolute inset-0 bg-gray-950/80 backdrop-grayscale-[0.3]"></div>
        
        {/* Decorative blobs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/30 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-600/30 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-[1400px] w-full mx-auto px-6 md:px-12 xl:px-20 pt-28 pb-40 relative z-10 text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-tight mb-6 text-white tracking-tight">
            Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 drop-shadow-lg">Dream Property</span><br className="hidden sm:block" /> Across India
          </motion.h1>
          <p className="text-gray-300 text-lg sm:text-xl md:text-2xl mb-12 max-w-3xl mx-auto animate-fade-in font-light drop-shadow-md">
            Buy, rent, or invest in premium RERA-verified properties. Access exclusive listings with virtual tours and direct builder contacts.
          </p>

          {/* Search Box - Pulled down to overlap next section */}
          <div className="bg-gray-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-4 shadow-2xl max-w-[56rem] mx-auto animate-fade-in -mb-40 relative z-20">
            {/* Tabs */}
            <div className="flex gap-2 mb-4 p-1.5 bg-black/50 rounded-2xl w-full max-w-[28rem] mx-auto">
              {['buy', 'rent', 'pg', 'projects'].map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`flex-1 py-2.5 text-sm font-bold rounded-xl capitalize transition-all duration-300 ${tab === t ? 'bg-blue-600 text-white shadow-lg scale-105' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}>
                  {t === 'pg' ? 'PG / Co-living' : t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 p-1">
              <div className="flex-1 flex items-center gap-3 bg-black/50 border border-white/5 rounded-2xl px-5 py-4 hover:border-blue-500/50 transition-colors focus-within:border-blue-500">
                <MapPin size={22} className="text-blue-400 flex-shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Enter city, locality, or project name..."
                  className="bg-transparent flex-1 text-white placeholder-gray-400 outline-none text-base"
                />
              </div>
              <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-4 rounded-2xl text-base flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-600/20">
                <Search size={20} /> Search
              </button>
            </form>

            {/* Quick searches */}
            <div className="flex flex-wrap justify-center items-center gap-3 mt-6">
              <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Trending:</span>
              {['2 BHK in Mumbai', '3 BHK in Bangalore', 'Villa in Goa', 'Office in Delhi'].map((q) => (
                <button key={q} onClick={() => navigate(`/properties?search=${encodeURIComponent(q)}`)}
                  className="text-xs text-gray-300 px-4 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/20 hover:text-white transition-all whitespace-nowrap">
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>



      {/* ─── Browse by City ──────────────────────────────────────── */}
      <section className="py-32 bg-[#0A0F1E]">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 xl:px-20">
          <motion.div 
            {...fadeInUp}
            className="flex flex-col items-center text-center justify-center mb-20 gap-8"
          >
            <div className="max-w-3xl">
              <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-6">Browse by City</h2>
              <p className="text-gray-400 text-lg md:text-xl font-light leading-relaxed">
                Explore premium real estate opportunities in India's most vibrant urban centers. 
                From luxury flats to strategic commercial spaces.
              </p>
            </div>
          </motion.div>
          
          <motion.div 
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true }}
            variants={{
              initial: { opacity: 0 },
              whileInView: { opacity: 1, transition: { staggerChildren: 0.05 } }
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10"
          >
            {CITIES.map((city) => (
              <motion.div
                key={city.name}
                variants={{
                  initial: { opacity: 0, scale: 0.95 },
                  whileInView: { opacity: 1, scale: 1 }
                }}
                whileHover={{ y: -10 }}
                onClick={() => navigate(`/properties?city=${city.name}`)}
                className="relative rounded-3xl overflow-hidden h-64 group shadow-2xl text-left border border-white/10 cursor-pointer"
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-110" 
                  style={{ backgroundImage: `url(${city.img})` }} 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-900/40 to-transparent group-hover:from-blue-950/80 transition-all duration-700" />
                
                <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between z-10">
                  <div>
                    <p className="text-2xl font-bold text-white tracking-tight">{city.name}</p>
                    <p className="text-sm text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity duration-500">View Listings</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center group-hover:bg-blue-600 group-hover:scale-110 transition-all duration-500">
                    <ArrowRight size={20} className="text-white transform group-hover:-rotate-45 transition-transform" />
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── Featured Properties ─────────────────────────────────── */}
      <section className="py-32 bg-[#050B14]">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 xl:px-20">
          <motion.div 
            {...fadeInUp} 
            className="flex flex-col items-center text-center justify-center mb-20 gap-10"
          >
            <div className="max-w-3xl">
              <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-6">Featured Collection</h2>
              <p className="text-gray-400 text-lg md:text-xl font-light leading-relaxed">
                Our hand-picked list of premium properties. Verified by our experts for quality, RERA compliance, and legal clarity.
              </p>
            </div>
            <button onClick={() => navigate('/properties?isPremium=true')}
              className="group inline-flex items-center gap-3 px-10 py-5 bg-white/5 border border-white/10 rounded-2xl text-white font-bold hover:bg-white/10 hover:border-blue-500/50 hover:shadow-[0_0_30px_rgba(37,99,235,0.1)] transition-all">
              View All Properties <ArrowRight size={22} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="property-card animate-pulse aspect-[4/3]">
                  <div className="h-64 bg-gray-800" />
                  <div className="p-6 space-y-4">
                    <div className="h-6 bg-gray-800 rounded w-1/2" />
                    <div className="h-4 bg-gray-800 rounded w-3/4" />
                    <div className="h-4 bg-gray-800 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredProperties.length === 0 ? (
            <div className="text-center py-32 glass rounded-[2.5rem] border border-white/5">
              <Building size={64} className="text-gray-700 mx-auto mb-8 opacity-50" />
              <p className="text-gray-400 text-2xl font-medium">No featured listings yet</p>
              <p className="text-gray-500 text-lg mt-4">Be the first to post a premium listing on our platform.</p>
              <button onClick={() => navigate('/post-property')} className="btn-primary mt-10 text-lg px-10 py-4">Post Property</button>
            </div>
          ) : (
            <motion.div 
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true }}
              variants={{
                initial: { opacity: 0 },
                whileInView: { opacity: 1, transition: { staggerChildren: 0.1 } }
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10"
            >
              {featuredProperties.map(prop => (
                <motion.div
                  key={prop._id}
                  variants={{
                    initial: { opacity: 0, y: 20 },
                    whileInView: { opacity: 1, y: 0 }
                  }}
                >
                  <PropertyCard property={prop} onShortlist={handleShortlist} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* ─── Role Cards ─────────────────────────────────────────── */}
      <section className="py-32 bg-gradient-to-b from-[#050B14] to-[#0A0F1E] border-y border-white/5">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 xl:px-20">
          <motion.div {...fadeInUp} className="text-center mb-24">
            <h2 className="text-4xl md:text-7xl font-black text-white mb-8 tracking-tighter">Everything Real Estate</h2>
            <p className="text-gray-400 text-xl md:text-2xl font-light max-w-3xl mx-auto leading-relaxed">
              We've bridged the gap between stakeholders. A unified ecosystem for every real estate journey.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {[
              { icon: Home, role: 'buyer', title: 'Buyers', desc: 'Secure your future with AI-powered search, direct seller contact, and seamless financial planning tools in one place.', cta: 'Start Exploring', href: '/properties', color: 'from-blue-600 to-blue-700' },
              { icon: Key, role: 'seller', title: 'Owners', desc: 'List your asset for free. Reach millions of verified leads and manage enquiries through a centralized modern owner dashboard.', cta: 'List Asset', href: '/post-property', color: 'from-emerald-600 to-emerald-700' },
              { icon: Users, role: 'agent', title: 'Agents', desc: 'Scale your business with premium branding, boosted visibility, and organized lead routing designed for real estate professionals.', cta: 'Join Network', href: '/register?role=agent', color: 'from-purple-600 to-purple-700' },
              { icon: Building, role: 'builder', title: 'Builders', desc: 'Launch RERA projects, upload interactive brochures, and manage your entire marketing campaign through data-driven analytics.', cta: 'Launch Project', href: '/register?role=builder', color: 'from-amber-600 to-amber-700' },
            ].map(({ icon: Icon, title, desc, cta, href, color }, index) => (
              <motion.div 
                key={title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="glass border border-white/5 rounded-[2rem] p-10 card-hover group flex flex-col items-center text-center h-full bg-white/[0.02]"
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-8 group-hover:rotate-6 group-hover:scale-110 transition-all duration-500`}>
                  <Icon size={28} className="text-white" />
                </div>
                <h3 className="text-2xl font-black text-white mb-4 tracking-tight">{title}</h3>
                <p className="text-gray-400 text-base leading-relaxed flex-1 font-light">{desc}</p>
                <button onClick={() => navigate(href)}
                  className="mt-10 inline-flex items-center gap-3 text-base font-bold text-blue-400 hover:text-blue-300 group-hover:gap-4 transition-all">
                  {cta} <ArrowRight size={18} />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ──────────────────────────────────────────── */}
      <section className="py-24 max-w-[1400px] w-full mx-auto px-6 md:px-12 xl:px-20">
        <motion.div {...fadeInUp} className="relative overflow-hidden rounded-[2rem] p-12 md:p-20 text-center shadow-2xl glass-strong border border-white/10"
          style={{ background: 'linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 40%, #7C3AED 100%)' }}>
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Ccircle cx='20' cy='20' r='1' fill='white'/%3E%3C/svg%3E")` }} />
          <div className="relative z-10">
            <h2 className="text-3xl font-black text-white mb-3">Ready to Post Your Property?</h2>
            <p className="text-blue-200 mb-7">List for FREE. Reach millions of buyers, renters & investors across India.</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <button onClick={() => navigate('/post-property')} className="btn-gold text-sm px-8 py-3">
                Post Free Property
              </button>
              <button onClick={() => navigate('/plans')} className="btn-secondary border-white/30 text-white text-sm px-8 py-3">
                Explore Plans
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default HomePage;
