import { useNavigate, useParams } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { 
  Building, MapPin, IndianRupee, Home, 
  CheckCircle2, ArrowRight, ArrowLeft, Loader2,
  Camera, Layout, Layers, CheckSquare, Navigation, Info
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import Swal from 'sweetalert2';

// Fix Leaflet's default marker icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const STEPS = [
  { id: 'basic', title: 'Basic Info', icon: Layout },
  { id: 'details', title: 'Details', icon: Layers },
  { id: 'location', title: 'Location', icon: MapPin },
  { id: 'amenities', title: 'Amenities', icon: CheckSquare }
];

const PROPERTY_TYPES = ['flat', 'house', 'villa', 'plot', 'commercial', 'pg', 'studio'];
const LISTING_TYPES = [
  { id: 'buy', label: 'Sell' },
  { id: 'rent', label: 'Rent' },
  { id: 'pg', label: 'PG / Co-Living' }
];
const FURNISHING = ['unfurnished', 'semi-furnished', 'fully-furnished'];
const AMENITIES_LIST = [
  'Swimming Pool', 'Gymnasium', '24x7 Security', 'Club House', 
  'Power Backup', 'Lift', 'Park', 'Reserved Parking', 
  'Rain Water Harvesting', 'Vastu Compliant', 'Intercom', 'Fire Safety'
];

const PostProperty = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!id);
  const [isEdit, setIsEdit] = useState(!!id);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'flat',
    listingType: 'buy',
    price: '',
    area: '',
    bedrooms: '',
    bathrooms: '',
    furnishing: 'unfurnished',
    address: {
      city: '',
      locality: '',
      state: '',
      street: '',
      pincode: ''
    },
    location: { type: 'Point', coordinates: [72.8777, 19.0760] }, // Default Mumbai [lng, lat]
    amenities: [],
    images: [] // For now just storing dummy URL
  });

  useEffect(() => {
    if (id) {
      fetchProperty();
    }
  }, [id]);

  const fetchProperty = async () => {
    try {
      const res = await api.get(`/properties/${id}`);
      const p = res.data.property;
      setFormData({
        title: p.title || '',
        description: p.description || '',
        type: p.type || 'flat',
        listingType: p.listingType || 'buy',
        price: p.price || '',
        area: p.area || '',
        bedrooms: p.bedrooms || '',
        bathrooms: p.bathrooms || '',
        furnishing: p.furnishing || 'unfurnished',
        address: {
          city: p.address?.city || '',
          locality: p.address?.locality || '',
          state: p.address?.state || '',
          street: p.address?.street || '',
          pincode: p.address?.pincode || ''
        },
        location: p.location || { type: 'Point', coordinates: [72.8777, 19.0760] }, // Default Mumbai
        amenities: p.amenities || [],
        images: p.images || []
      });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to load property details', background: '#111827', color: '#F9FAFB' });
    } finally {
      setFetching(false);
    }
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateAddress = (field, value) => {
    setFormData(prev => ({ ...prev, address: { ...prev.address, [field]: value } }));
  };

  const updateLocation = (lat, lng) => {
    setFormData(prev => ({ ...prev, location: { type: 'Point', coordinates: [lng, lat] } }));
  };

  // Helper component to handle map clicks for location selection
  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        updateLocation(e.latlng.lat, e.latlng.lng);
      },
    });

    return (
      <Marker position={[formData.location.coordinates[1], formData.location.coordinates[0]]} />
    );
  };

  // Helper component to center map on command
  const MapRefresher = ({ center }) => {
    const map = useMap();
    useEffect(() => {
      if (center) map.setView(center, 15);
    }, [center, map]);
    return null;
  };

  const locateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        updateLocation(pos.coords.latitude, pos.coords.longitude);
      });
    } else {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Geolocation is not supported by your browser.', background: '#111827', color: '#F9FAFB' });
    }
  };

  const toggleAmenity = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const validateStep = () => {
    if (step === 0) {
      return formData.title && formData.description && formData.price && formData.area;
    }
    if (step === 1) {
      return formData.type && formData.listingType;
    }
    if (step === 2) {
      return formData.address.city && formData.address.locality && formData.address.state;
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep()) setStep(s => s + 1);
    else Swal.fire({ icon: 'warning', title: 'Missing Info', text: 'Please fill all required fields.', background: '#111827', color: '#F9FAFB' });
  };

  const prevStep = () => setStep(s => s - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Add default image if none provided
      const payload = { ...formData };
      if (payload.images.length === 0) {
        payload.images = [{ url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=1200' }];
      }

      if (isEdit) {
         await api.put(`/properties/${id}`, payload);
         Swal.fire({
           icon: 'success',
           title: 'Property Updated!',
           text: 'Your property details have been successfully updated.',
           background: '#111827',
           color: '#F9FAFB',
           confirmButtonColor: '#2563EB'
         });
         navigate(`/property/${id}`);
      } else {
        const res = await api.post('/properties', payload);
        Swal.fire({
          icon: 'success',
          title: 'Property Listed!',
          text: 'Your property has been successfully listed on PropVerse.',
          background: '#111827',
          color: '#F9FAFB',
          confirmButtonColor: '#2563EB'
        });
        navigate(`/property/${res.data.property._id}`);
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.response?.data?.message || 'Failed to list property',
        background: '#111827',
        color: '#F9FAFB'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-20 px-6">
      <div className="max-w-[1400px] mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h1 className="text-4xl font-black text-white mb-4">{isEdit ? 'Update Your Property' : 'Post Your Property'}</h1>
          <p className="text-gray-400">{isEdit ? 'Edit your existing listing details below' : 'Reach millions of buyers and tenants on India\'s #1 portal'}</p>
        </div>

        {/* Stepper Progress */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="flex items-center justify-between relative px-10">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/5 -translate-y-1/2 -z-10" />
            <div 
              className="absolute top-1/2 left-0 h-0.5 gradient-blue -translate-y-1/2 -z-10 transition-all duration-500" 
              style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
            />
            
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex flex-col items-center">
                <div 
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                    i <= step ? 'gradient-blue text-white shadow-lg' : 'bg-gray-800 text-gray-500'
                  }`}
                >
                  {i < step ? <CheckCircle2 size={24} /> : <s.icon size={20} />}
                </div>
                <span className={`text-xs font-bold mt-2 transition-colors ${i <= step ? 'text-white' : 'text-gray-500'}`}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Form Container */}
        <div className="max-w-4xl mx-auto glass border border-white/7 rounded-3xl p-8 md:p-12 shadow-2xl overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {step === 0 && (
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="md:col-span-2">
                    <label className="label-text">Property Title *</label>
                    <input 
                      type="text" 
                      className="input-dark text-lg" 
                      placeholder="e.g. Luxurious 3 BHK Villa with Private Pool"
                      value={formData.title}
                      onChange={e => updateField('title', e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label-text">Description *</label>
                    <textarea 
                      className="input-dark min-h-[120px] py-4" 
                      placeholder="Describe the best features, neighborhood, and amenities..."
                      value={formData.description}
                      onChange={e => updateField('description', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label-text">Price (₹) *</label>
                    <div className="relative">
                      <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <input 
                        type="number" 
                        className="input-dark pl-12" 
                        placeholder="Total price"
                        value={formData.price}
                        onChange={e => updateField('price', e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="label-text">Built-up Area (Sq.ft) *</label>
                    <div className="relative">
                      <Layout className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <input 
                        type="number" 
                        className="input-dark pl-12" 
                        placeholder="e.g. 1850"
                        value={formData.area}
                        onChange={e => updateField('area', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-8">
                  <div>
                    <label className="label-text mb-4 block">Property Category</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {PROPERTY_TYPES.map(t => (
                        <button 
                          key={t}
                          onClick={() => updateField('type', t)}
                          className={`py-3 rounded-xl border capitalize text-sm font-semibold transition-all ${
                            formData.type === t ? 'border-blue-500 bg-blue-500/10 text-blue-400' : 'border-white/7 hover:border-white/20 text-gray-400'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="label-text mb-4 block">Listed for</label>
                    <div className="grid grid-cols-3 gap-3">
                      {LISTING_TYPES.map(t => (
                        <button 
                          key={t.id}
                          onClick={() => updateField('listingType', t.id)}
                          className={`py-4 rounded-xl border text-sm font-bold transition-all ${
                            formData.listingType === t.id ? 'gradient-blue text-white' : 'border-white/7 hover:border-white/20 text-gray-400'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                    <div>
                      <label className="label-text">Bedrooms</label>
                      <input 
                        type="number" className="input-dark" placeholder="0"
                        value={formData.bedrooms} onChange={e => updateField('bedrooms', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="label-text">Bathrooms</label>
                      <input 
                        type="number" className="input-dark" placeholder="0"
                        value={formData.bathrooms} onChange={e => updateField('bathrooms', e.target.value)}
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="label-text">Furnishing</label>
                      <select 
                        className="input-dark capitalize"
                        value={formData.furnishing} onChange={e => updateField('furnishing', e.target.value)}
                      >
                        {FURNISHING.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="label-text">City *</label>
                    <input 
                      type="text" className="input-dark" placeholder="Mumbai, Pune, etc."
                      value={formData.address.city} onChange={e => updateAddress('city', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label-text">Locality *</label>
                    <input 
                      type="text" className="input-dark" placeholder="e.g. Worli"
                      value={formData.address.locality} onChange={e => updateAddress('locality', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label-text">State *</label>
                    <input 
                      type="text" className="input-dark" placeholder="Maharashtra"
                      value={formData.address.state} onChange={e => updateAddress('state', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label-text">Pincode</label>
                    <input 
                      type="text" className="input-dark" placeholder="400018"
                      value={formData.address.pincode} onChange={e => updateAddress('pincode', e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label-text">Building / Street Name</label>
                    <input 
                      type="text" className="input-dark" placeholder="e.g. Flat 402, Sea View Apts"
                      value={formData.address.street} onChange={e => updateAddress('street', e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                      <label className="label-text">Locate your property on map *</label>
                      <button 
                        type="button"
                        onClick={locateMe}
                        className="flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20"
                      >
                        <Navigation size={12} /> Use My Current Location
                      </button>
                    </div>
                    
                    <div className="h-[350px] rounded-2xl overflow-hidden border border-white/10 shadow-inner relative z-10">
                      <MapContainer 
                        center={[formData.location.coordinates[1], formData.location.coordinates[0]]} 
                        zoom={13} 
                        style={{ height: '100%', width: '100%' }}
                        scrollWheelZoom={true}
                      >
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        <LocationMarker />
                        <MapRefresher center={[formData.location.coordinates[1], formData.location.coordinates[0]]} />
                      </MapContainer>
                      <div className="absolute bottom-4 left-4 z-[1000] glass px-3 py-1.5 rounded-lg border border-white/10 shadow-lg pointer-events-none">
                         <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">Coordinates</p>
                         <p className="text-xs text-white font-mono">{formData.location.coordinates[1].toFixed(6)}, {formData.location.coordinates[0].toFixed(6)}</p>
                      </div>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-3 flex items-center gap-1.5">
                      <Info size={12} /> Click on the map to place a pin exactly where your property is located.
                    </p>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8">
                  <div>
                    <label className="label-text mb-4 block">Select Amenities</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {AMENITIES_LIST.map(a => (
                        <button 
                          key={a}
                          onClick={() => toggleAmenity(a)}
                          className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all ${
                            formData.amenities.includes(a) ? 'border-blue-500 bg-blue-500/10 text-blue-400' : 'border-white/7 hover:border-white/20 text-gray-400'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${formData.amenities.includes(a) ? 'bg-blue-500 border-blue-500' : 'border-gray-600'}`}>
                            {formData.amenities.includes(a) && <CheckCircle2 size={10} className="text-white" />}
                          </div>
                          {a}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="p-6 border-2 border-dashed border-white/10 rounded-2xl text-center bg-white/5">
                    <Camera size={40} className="text-gray-600 mx-auto mb-3" />
                    <p className="text-white font-bold">Add Photos</p>
                    <p className="text-gray-500 text-xs mt-1">Upload high-quality images of your property to increase leads by 2.5x</p>
                    <button type="button" className="mt-4 badge badge-blue py-1.5 px-4 cursor-pointer hover:opacity-80">Upload Images</button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Actions */}
          <div className="flex items-center justify-between mt-12 pt-8 border-t border-white/7">
            {step > 0 ? (
              <button 
                onClick={prevStep}
                className="btn-secondary py-3 px-6 flex items-center gap-2"
              >
                <ArrowLeft size={18} /> Back
              </button>
            ) : <div />}

            {step < STEPS.length - 1 ? (
              <button 
                onClick={nextStep}
                className="btn-primary py-3 px-8 flex items-center gap-2 active:scale-95 transition-transform"
              >
                Next Step <ArrowRight size={18} />
              </button>
            ) : (
              <button 
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary py-3 px-10 flex items-center gap-2 gradient-blue shadow-lg shadow-blue-500/30"
              >
                {loading ? <><Loader2 size={18} className="animate-spin" /> {isEdit ? 'Updating...' : 'Publishing...'}</> : <><CheckCircle2 size={18} /> {isEdit ? 'Update Property' : 'List Property Now'}</>}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostProperty;
