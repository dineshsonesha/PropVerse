import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Filter, MapPin, Grid3X3, Map, SlidersHorizontal, X, ChevronDown, Loader } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png', iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png', shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png' });

const AMENITIES_LIST = ['Gym', 'Swimming Pool', 'Parking', 'Security', 'Lift', 'Clubhouse', 'Garden', 'Power Backup', 'WiFi', 'CCTV'];

const PropertiesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // grid | map
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState({
    listingType: searchParams.get('listingType') || '',
    city: searchParams.get('city') || '',
    locality: '',
    type: searchParams.get('type') || '',
    minPrice: '',
    maxPrice: '',
    minArea: '',
    maxArea: '',
    bedrooms: '',
    furnishing: '',
    isVerified: false,
    isOwnerListed: false,
    sortBy: 'relevance',
    search: searchParams.get('search') || '',
  });

  // Sync internal filters with URL changes (e.g. clicking "Buy" then "Rent" from Navbar)
  useEffect(() => {
    setFilters(prev => ({
      ...prev,
      listingType: searchParams.get('listingType') ?? prev.listingType,
      type: searchParams.get('type') ?? prev.type,
      search: searchParams.get('search') ?? prev.search,
    }));
    setPage(1);
  }, [searchParams]);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, page };
      Object.keys(params).forEach(k => { if (!params[k] || params[k] === false) delete params[k]; });
      const res = await api.get('/properties', { params });
      setProperties(res.data.properties || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  const updateFilter = (key, value) => setFilters(prev => ({ ...prev, [key]: value }));

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProperties();
  };

  const clearFilters = () => {
    setFilters({ listingType: '', city: '', locality: '', type: '', minPrice: '', maxPrice: '', minArea: '', maxArea: '', bedrooms: '', furnishing: '', isVerified: false, isOwnerListed: false, sortBy: 'relevance', search: '' });
    setPage(1);
  };

  const FilterPanel = () => (
    <div className="glass border border-white/7 rounded-2xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-white flex items-center gap-2"><SlidersHorizontal size={16} /> Filters</h3>
        <button onClick={clearFilters} className="text-xs text-blue-400 hover:text-blue-300">Clear All</button>
      </div>

      {/* Listing Type */}
      <div>
        <label className="text-xs font-semibold text-gray-400 mb-2 block uppercase tracking-wider">Looking For</label>
        <div className="flex gap-2 flex-wrap">
          {['', 'buy', 'rent', 'pg'].map(lt => (
            <button key={lt} onClick={() => updateFilter('listingType', lt)}
              className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all capitalize ${filters.listingType === lt ? 'gradient-blue text-white' : 'glass-light text-gray-400 hover:text-white'}`}>
              {lt || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Property Type */}
      <div>
        <label className="text-xs font-semibold text-gray-400 mb-2 block uppercase tracking-wider">Property Type</label>
        <select value={filters.type} onChange={e => updateFilter('type', e.target.value)} className="input-dark text-sm">
          <option value="">All Types</option>
          {['flat', 'house', 'villa', 'plot', 'commercial', 'pg', 'studio'].map(t => <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
        </select>
      </div>

      {/* Bedrooms */}
      <div>
        <label className="text-xs font-semibold text-gray-400 mb-2 block uppercase tracking-wider">BHK</label>
        <div className="flex gap-2 flex-wrap">
          {['', '1', '2', '3', '4', '5'].map(b => (
            <button key={b} onClick={() => updateFilter('bedrooms', b)}
              className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${filters.bedrooms === b ? 'gradient-blue text-white' : 'glass-light text-gray-400 hover:text-white'}`}>
              {b ? `${b} BHK` : 'Any'}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="text-xs font-semibold text-gray-400 mb-2 block uppercase tracking-wider">Price Range (₹)</label>
        <div className="grid grid-cols-2 gap-2">
          <input type="number" placeholder="Min" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} className="input-dark text-sm" />
          <input type="number" placeholder="Max" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} className="input-dark text-sm" />
        </div>
      </div>

      {/* Area */}
      <div>
        <label className="text-xs font-semibold text-gray-400 mb-2 block uppercase tracking-wider">Area (sqft)</label>
        <div className="grid grid-cols-2 gap-2">
          <input type="number" placeholder="Min" value={filters.minArea} onChange={e => updateFilter('minArea', e.target.value)} className="input-dark text-sm" />
          <input type="number" placeholder="Max" value={filters.maxArea} onChange={e => updateFilter('maxArea', e.target.value)} className="input-dark text-sm" />
        </div>
      </div>

      {/* Furnishing */}
      <div>
        <label className="text-xs font-semibold text-gray-400 mb-2 block uppercase tracking-wider">Furnishing</label>
        <select value={filters.furnishing} onChange={e => updateFilter('furnishing', e.target.value)} className="input-dark text-sm">
          <option value="">Any</option>
          {['unfurnished', 'semi-furnished', 'fully-furnished'].map(f => <option key={f} value={f}>{f.split('-').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ')}</option>)}
        </select>
      </div>

      {/* Checkboxes */}
      <div className="space-y-2">
        {[
          { key: 'isVerified', label: 'Verified Only' },
          { key: 'isOwnerListed', label: 'Owner Listed' },
        ].map(({ key, label }) => (
          <label key={key} className="flex items-center gap-3 cursor-pointer group">
            <div onClick={() => updateFilter(key, !filters[key])}
              className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${filters[key] ? 'bg-blue-600 border-blue-600' : 'border-gray-600 group-hover:border-blue-500'}`}>
              {filters[key] && <svg viewBox="0 0 12 12" className="w-3 h-3 text-white fill-current"><path d="M10 3L5 8L2 5"/></svg>}
            </div>
            <span className="text-sm text-gray-300">{label}</span>
          </label>
        ))}
      </div>

      <button onClick={() => { setPage(1); fetchProperties(); }} className="btn-primary w-full text-sm justify-center">
        Apply Filters
      </button>
    </div>
  );

  return (
    <div className="min-h-screen py-16">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 xl:px-20">
        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex gap-3 mb-6">
          <div className="flex-1 flex items-center gap-3 glass border border-white/7 rounded-xl px-4 py-3">
            <Search size={18} className="text-gray-500 flex-shrink-0" />
            <input type="text" placeholder="Search by city, locality, or project..."
              value={filters.search} onChange={e => updateFilter('search', e.target.value)}
              className="bg-transparent flex-1 text-white placeholder-gray-500 outline-none text-sm" />
          </div>
          <div className="flex items-center gap-3 glass border border-white/7 rounded-xl px-4">
            <MapPin size={15} className="text-gray-500" />
            <input type="text" placeholder="City" value={filters.city} onChange={e => updateFilter('city', e.target.value)} className="bg-transparent text-white text-sm outline-none w-24 placeholder-gray-500" />
          </div>
          <button type="submit" className="btn-primary text-sm px-5">Search</button>
        </form>

        <div className="flex gap-6">
          {/* Filter sidebar - desktop */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <FilterPanel />
          </div>

          {/* Results */}
          <div className="flex-1">
            {/* Results toolbar */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-white font-semibold">{total.toLocaleString()} Properties</p>
                {filters.city && <p className="text-gray-400 text-sm">in {filters.city}</p>}
              </div>
              <div className="flex items-center gap-3">
                {/* Sort */}
                <select value={filters.sortBy} onChange={e => updateFilter('sortBy', e.target.value)} className="input-dark text-xs py-1.5">
                  {[['relevance','Relevance'],['newest','Newest'],['price-asc','Price: Low-High'],['price-desc','Price: High-Low']].map(([val,label])=>
                    <option key={val} value={val}>{label}</option>)}
                </select>
                {/* View toggle */}
                <div className="flex glass border border-white/7 rounded-lg overflow-hidden">
                  <button onClick={() => setViewMode('grid')} className={`p-2 transition-all ${viewMode==='grid'?'gradient-blue text-white':'text-gray-400 hover:text-white'}`}><Grid3X3 size={16}/></button>
                  <button onClick={() => setViewMode('map')} className={`p-2 transition-all ${viewMode==='map'?'gradient-blue text-white':'text-gray-400 hover:text-white'}`}><Map size={16}/></button>
                </div>
                {/* Mobile filter */}
                <button onClick={() => setFilterOpen(!filterOpen)} className="lg:hidden flex items-center gap-1.5 btn-secondary text-xs py-1.5 px-3">
                  <Filter size={14} /> Filters
                </button>
              </div>
            </div>

            {/* Mobile filter panel */}
            {filterOpen && <div className="lg:hidden mb-4"><FilterPanel /></div>}

            {loading ? (
              <div className="flex items-center justify-center h-60">
                <Loader size={32} className="text-blue-400 animate-spin" />
              </div>
            ) : viewMode === 'grid' ? (
              <>
                {properties.length === 0 ? (
                  <div className="text-center py-20 glass rounded-2xl">
                    <Search size={48} className="text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 text-lg">No properties found</p>
                    <p className="text-gray-500 text-sm mt-2">Try adjusting your filters or search query</p>
                    <button onClick={clearFilters} className="btn-primary mt-5 text-sm">Clear Filters</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {properties.map(p => <PropertyCard key={p._id} property={p} />)}
                  </div>
                )}
                {/* Pagination */}
                {pages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    {[...Array(Math.min(pages, 7))].map((_, i) => (
                      <button key={i} onClick={() => setPage(i + 1)}
                        className={`w-9 h-9 rounded-lg text-sm font-semibold transition-all ${page === i+1 ? 'gradient-blue text-white' : 'glass text-gray-400 hover:text-white'}`}>
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl overflow-hidden border border-white/7" style={{ height: '70vh' }}>
                <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' />
                  {properties.filter(p => p.location?.coordinates?.[0]).map(p => (
                    <Marker key={p._id} position={[p.location.coordinates[1], p.location.coordinates[0]]}>
                      <Popup>
                        <div className="text-xs">
                          <p className="font-bold">{p.title}</p>
                          <p>{p.address?.locality}, {p.address?.city}</p>
                          <Link to={`/property/${p._id}`} className="text-blue-600">View Details</Link>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertiesPage;
