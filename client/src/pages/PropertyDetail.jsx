import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import ShareModal from '../components/ShareModal';
import { MapPin, Bed, Bath, Maximize2, CheckCircle2, Phone, Mail, Share2, Heart, ShieldCheck, CreditCard, ChevronLeft, ChevronRight, Map, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({ name: '', email: '', phone: '', message: '' });

  useEffect(() => {
    fetchProperty();
  }, [id]);

  useEffect(() => {
    if (user) setEnquiryForm({ name: user.name, email: user.email, phone: user.phone || '', message: `I am interested in this property. Please contact me.` });
  }, [user]);

  const fetchProperty = async () => {
    try {
      const res = await api.get(`/properties/${id}`);
      setProperty(res.data.property);
    } catch {
      Swal.fire({ icon: 'error', title: 'Not Found', background: '#111827', color: '#FFF' });
    } finally {
      setLoading(false);
    }
  };

  const submitEnquiry = async (e) => {
    e.preventDefault();
    if (!user) {
      Swal.fire({ icon: 'info', title: 'Login Required', text: 'Please sign in to contact the owner.', background: '#111827', color: '#FFF' });
      return;
    }
    try {
      await api.post(`/properties/${id}/enquire`, enquiryForm);
      Swal.fire({ icon: 'success', title: 'Enquiry Sent!', text: 'The owner/agent will contact you shortly.', background: '#111827', color: '#FFF', confirmButtonColor: '#2563EB' });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Failed to send', background: '#111827', color: '#FFF' });
    }
  };

  const handleShortlist = async () => {
    if (!user) return Swal.fire({ icon: 'info', title: 'Login Required', background: '#111827', color: '#FFF' });
    try {
      await api.post('/shortlist/toggle', { propertyId: id });
      Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Shortlist updated', showConfirmButton: false, timer: 1500 });
    } catch {}
  };

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: 'Delete Property?', text: "You won't be able to revert this!", icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#EF4444', cancelButtonColor: '#374151', confirmButtonText: 'Yes, delete it',
      background: '#111827', color: '#F9FAFB'
    });
    if (result.isConfirmed) {
      try {
        await api.delete(`/properties/${id}`);
        Swal.fire({ icon: 'success', title: 'Deleted!', background: '#111827', color: '#F9FAFB', timer: 1500, showConfirmButton: false });
        navigate(user?.role === 'admin' ? '/dashboard/admin' : '/dashboard/' + user?.role);
      } catch (e) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete', background: '#111827', color: '#F9FAFB' });
      }
    }
  };

  const handleShare = () => {
    setIsShareOpen(true);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!property) return <div className="text-center py-20 text-white">Property not found</div>;

  const images = property.images && property.images.length > 0 ? property.images : [{ url: 'https://placehold.co/800x600/111827/374151?text=No+Image' }];
  const formatINR = (n) => n >= 10000000 ? `₹${(n/10000000).toFixed(2)} Cr` : n >= 100000 ? `₹${(n/100000).toFixed(1)} L` : `₹${n.toLocaleString('en-IN')}`;

  const EMI = Math.round((property.price * 0.007 * Math.pow(1.007, 240)) / (Math.pow(1.007, 240) - 1)); // Rough 8.5% 20yr calc

  return (
    <div className="min-h-screen py-16">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 xl:px-20">
        
        {/* Breadcrumb & Actions */}
        <div className="flex justify-between items-center mb-6">
          <div className="text-sm text-gray-400 font-medium">
            <Link to="/" className="hover:text-white">Home</Link> <span className="mx-2">/</span>
            <Link to={`/properties?city=${property.address.city}`} className="hover:text-white">{property.address.city}</Link> <span className="mx-2">/</span>
            <span className="text-gray-300 line-clamp-1">{property.title}</span>
          </div>
          <div className="flex gap-3">
            {user && (user._id === property.owner?._id || user.role === 'admin') && (
              <button onClick={handleDelete} className="btn-secondary py-1.5 px-3 text-sm hidden sm:flex border-red-500/50 text-red-500 hover:bg-red-500/10"><Trash2 size={16}/> Delete</button>
            )}
            <button onClick={handleShortlist} className="btn-secondary py-1.5 px-3 text-sm hidden sm:flex"><Heart size={16}/> Save</button>
            <button onClick={handleShare} className="btn-secondary py-1.5 px-3 text-sm hidden sm:flex"><Share2 size={16}/> Share</button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Main Content (Left, 2 cols) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Image Gallery */}
            <div className="rounded-2xl overflow-hidden glass border border-white/7">
              <div className="relative h-64 sm:h-96 md:h-[450px]">
                <img src={images[activeImg].url} alt={property.title} className="w-full h-full object-cover" />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="badge badge-blue capitalize shadow-xl">{property.listingType}</span>
                  {property.isPremium && <span className="badge badge-gold shadow-xl">Promoted</span>}
                </div>
                {images.length > 1 && (
                  <div className="absolute inset-y-0 w-full flex justify-between items-center px-4">
                    <button onClick={()=>setActiveImg(i=>(i===0?images.length-1:i-1))} className="w-10 h-10 rounded-full glass flex items-center justify-center text-white hover:bg-white/20 transition-all shadow-xl"><ChevronLeft size={24}/></button>
                    <button onClick={()=>setActiveImg(i=>(i===images.length-1?0:i+1))} className="w-10 h-10 rounded-full glass flex items-center justify-center text-white hover:bg-white/20 transition-all shadow-xl"><ChevronRight size={24}/></button>
                  </div>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto custom-scrollbar bg-black/40">
                  {images.map((img, idx) => (
                    <img key={idx} src={img.url} onClick={()=>setActiveImg(idx)} className={`w-20 h-14 object-cover rounded-lg cursor-pointer transition-all ${idx===activeImg?'ring-2 ring-blue-500 opacity-100':'opacity-50 hover:opacity-100'}`} />
                  ))}
                </div>
              )}
            </div>

            {/* Title & Key Info */}
            <div>
              <div className="flex justify-between items-start gap-4 mb-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">{property.title}</h1>
                  <p className="text-gray-400 flex items-center gap-1.5"><MapPin size={16} className="text-blue-400"/> {property.address.locality}, {property.address.city}, {property.address.state}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-black text-white">{formatINR(property.price)}</p>
                  <p className="text-sm text-gray-400">@ ₹{Math.round(property.price / property.area).toLocaleString('en-IN')}/sqft</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 p-5 glass border border-white/7 rounded-2xl">
                <div className="flex items-center gap-3 pr-6 border-r border-white/10">
                  <Bed className="text-blue-400" size={24}/><div><p className="text-gray-400 text-xs uppercase tracking-wider font-semibold">Bedrooms</p><p className="text-white font-bold">{property.bedrooms} BHK</p></div>
                </div>
                <div className="flex items-center gap-3 pr-6 border-r border-white/10">
                  <Bath className="text-blue-400" size={24}/><div><p className="text-gray-400 text-xs uppercase tracking-wider font-semibold">Bathrooms</p><p className="text-white font-bold">{property.bathrooms}</p></div>
                </div>
                <div className="flex items-center gap-3 pr-6 border-r border-white/10">
                  <Maximize2 className="text-blue-400" size={24}/><div><p className="text-gray-400 text-xs uppercase tracking-wider font-semibold">Super Area</p><p className="text-white font-bold">{property.area} sqft</p></div>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-blue-400" size={24}/><div><p className="text-gray-400 text-xs uppercase tracking-wider font-semibold">Status</p><p className="text-green-400 font-bold capitalize">{property.status}</p></div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="glass border border-white/7 rounded-2xl p-6 md:p-8">
              <h2 className="text-xl font-bold text-white mb-4">Description</h2>
              <p className="text-gray-300 leading-relaxed whitespace-pre-line">{property.description}</p>
            </div>

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div className="glass border border-white/7 rounded-2xl p-6 md:p-8">
                <h2 className="text-xl font-bold text-white mb-5">Amenities & Features</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
                  {property.amenities.map(a => (
                    <div key={a} className="flex items-center gap-2 text-gray-300 font-medium">
                      <CheckCircle2 size={18} className="text-green-500" /> {a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Map */}
            {property.location?.coordinates?.[0] !== 0 && (
              <div className="glass border border-white/7 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Map className="text-blue-400" size={20}/> Location Map</h2>
                <div className="h-80 rounded-xl overflow-hidden">
                  <MapContainer center={[property.location.coordinates[1], property.location.coordinates[0]]} zoom={14} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' />
                    <Marker position={[property.location.coordinates[1], property.location.coordinates[0]]}>
                      <Popup>{property.title}</Popup>
                    </Marker>
                  </MapContainer>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar (Right, 1 col) */}
          <div className="space-y-6">
            
            {/* Contact Form */}
            <div className="glass border border-white/7 rounded-2xl p-6 sticky top-24">
              {property.owner && (
                <div className="flex items-center gap-4 pb-5 border-b border-white/10 mb-5">
                  <div className="w-14 h-14 rounded-full gradient-blue flex justify-center items-center text-xl font-bold text-white shadow-lg">
                    {property.owner.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white font-bold">{property.owner.name}</p>
                    <p className="text-xs text-gray-400 capitalize">{property.owner.role} • {property.isVerified ? 'Verified' : 'New'}</p>
                  </div>
                </div>
              )}

              <h3 className="text-lg font-bold text-white mb-4">Contact {property.owner?.role === 'agent' ? 'Agent' : 'Owner'}</h3>
              <form onSubmit={submitEnquiry} className="space-y-4">
                <input type="text" required placeholder="Name" value={enquiryForm.name} onChange={e=>setEnquiryForm(p=>({...p,name:e.target.value}))} className="input-dark text-sm" />
                <input type="email" required placeholder="Email" value={enquiryForm.email} onChange={e=>setEnquiryForm(p=>({...p,email:e.target.value}))} className="input-dark text-sm" />
                <input type="tel" placeholder="Phone Number" value={enquiryForm.phone} onChange={e=>setEnquiryForm(p=>({...p,phone:e.target.value}))} className="input-dark text-sm" />
                <textarea required placeholder="Message" rows={3} value={enquiryForm.message} onChange={e=>setEnquiryForm(p=>({...p,message:e.target.value}))} className="input-dark text-sm resize-none" />
                <button type="submit" className="btn-primary w-full justify-center">Get Contact Details</button>
              </form>
            </div>

            {/* Quick EMI */}
            {property.listingType === 'buy' && (
              <div className="glass border border-white/7 rounded-2xl p-6" style={{ background: 'linear-gradient(145deg, rgba(17,24,39,0.8) 0%, rgba(30,58,138,0.2) 100%)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <CreditCard className="text-blue-400" size={20}/>
                  <h3 className="text-white font-bold">Estimated EMI</h3>
                </div>
                <p className="text-3xl font-black text-white mb-1">{formatINR(EMI)}<span className="text-sm text-gray-400 font-normal"> /month</span></p>
                <p className="text-xs text-blue-200 mb-4">Calculated for 20 Yrs @ 8.5% p.a. (80% Loan)</p>
                <Link to="/calculators" className="btn-secondary w-full justify-center text-sm py-2">View EMI Breakup</Link>
              </div>
            )}

          </div>
        </div>
      </div>
      
      {/* Share Modal Portal */}
      <ShareModal 
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        property={property}
      />
    </div>
  );
};

export default PropertyDetail;
