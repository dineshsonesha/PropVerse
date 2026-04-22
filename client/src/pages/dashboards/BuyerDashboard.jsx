import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../lib/api';
import PropertyCard from '../../components/PropertyCard';
import { Heart, Bell, MessageSquare, ShieldCheck, CreditCard, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import ProfileSettings from '../../components/dashboards/ProfileSettings';

const BuyerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('shortlist');
  const [shortlist, setShortlist] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'shortlist') {
        const res = await api.get('/shortlist');
        setShortlist(res.data.properties || []);
      } else if (activeTab === 'enquiries') {
        const res = await api.get('/enquiries/sent');
        setEnquiries(res.data.enquiries || []);
      }
    } catch {
      //
    } finally {
      setLoading(false);
    }
  };

  const removeShortlist = async (id) => {
    try {
      await api.post('/shortlist/toggle', { propertyId: id });
      setShortlist(prev => prev.filter(p => p._id !== id));
      Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Removed from shortlist', showConfirmButton: false, timer: 1500 });
    } catch {}
  };

  const TABS = [
    { id: 'shortlist', label: 'Shortlisted Properties', icon: Heart },
    { id: 'enquiries', label: 'My Enquiries', icon: MessageSquare },
    { id: 'profile', label: 'Profile Settings', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row gap-8">
        
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="glass border border-white/7 rounded-2xl p-6 text-center mb-6">
            <div className="w-20 h-20 rounded-full mx-auto overflow-hidden gradient-blue flex items-center justify-center text-3xl font-bold text-white mb-3 shadow-[0_0_20px_rgba(37,99,235,0.4)] border-2 border-white/10">
              {user?.profilePic ? (
                <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                user?.name?.[0]?.toUpperCase() || 'U'
              )}
            </div>
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-sm text-gray-400 mb-2">{user?.email}</p>
            <span className="badge badge-blue capitalize">{user?.role}</span>
          </div>

          <div className="glass border border-white/7 rounded-2xl p-2 flex flex-col gap-1">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === t.id ? 'gradient-blue text-white shadow-lg shadow-blue-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                <t.icon size={18} className={activeTab === t.id ? 'text-white' : 'text-gray-500'} />
                {t.label}
              </button>
            ))}
          </div>

        </div>

        {/* Content Area */}
        <div className="flex-1">
          {activeTab === 'shortlist' && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Shortlisted Properties</h2>
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1,2,3].map(i => <div key={i} className="h-72 bg-gray-800 rounded-2xl animate-pulse"/>)}
                </div>
              ) : shortlist.length === 0 ? (
                <div className="text-center py-20 glass rounded-2xl border border-white/7">
                  <Heart size={48} className="text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-300 text-lg font-medium">Your shortlist is empty</p>
                  <p className="text-gray-500 text-sm mt-2">Save properties you like to compare them later.</p>
                  <Link to="/properties" className="btn-primary mt-6 text-sm inline-flex">Explore Properties</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {shortlist.map(prop => <PropertyCard key={prop._id} property={prop} isShortlisted={true} onShortlist={removeShortlist} />)}
                </div>
              )}
            </div>
          )}

          {activeTab === 'enquiries' && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">My Enquiries</h2>
              <div className="space-y-4">
                {enquiries.length === 0 && !loading && (
                   <div className="text-center py-16 glass rounded-2xl border border-white/7">
                     <p className="text-gray-400">You haven't made any enquiries yet.</p>
                   </div>
                )}
                {enquiries.map(enq => (
                  <div key={enq._id} className="glass border border-white/7 rounded-2xl p-5 hover:border-blue-500/30 transition-all">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-white font-semibold line-clamp-1">{enq.property?.title || enq.project?.name || 'Property'}</h3>
                        <p className="text-xs text-gray-400 mt-1">{new Date(enq.createdAt).toLocaleDateString()}</p>
                      </div>
                      <span className={`badge text-xs ${enq.status==='replied'?'badge-green':enq.status==='read'?'badge-blue':'badge-gold'}`}>
                        {enq.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="bg-[#0A0F1E] border border-white/5 rounded-xl p-4 mb-3">
                      <p className="text-sm text-gray-300">"{enq.message}"</p>
                    </div>
                    {enq.reply && (
                      <div className="bg-blue-900/20 border border-blue-500/20 rounded-xl p-4">
                        <p className="text-xs text-blue-400 font-semibold mb-1">Reply from Owner/Agent:</p>
                        <p className="text-sm text-blue-100">{enq.reply}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <ProfileSettings />
          )}
        </div>
      </div>
    </div>
  );
};

export default BuyerDashboard;
