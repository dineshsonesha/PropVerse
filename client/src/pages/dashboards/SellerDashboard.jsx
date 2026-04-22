import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../lib/api';
import PropertyCard from '../../components/PropertyCard';
import { Home, MessageSquare, BarChart, PlusCircle, Settings, Edit, Eye, Trash2, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import ProfileSettings from '../../components/dashboards/ProfileSettings';

const SellerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('inventory');
  const [properties, setProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'inventory') {
        const res = await api.get('/properties/my');
        setProperties(res.data.properties || []);
      } else if (activeTab === 'enquiries') {
        const res = await api.get('/enquiries');
        setEnquiries(res.data.enquiries || []);
      }
    } catch {
      //
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Delete Listing?', text: "You won't be able to revert this!", icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#EF4444', cancelButtonColor: '#374151', confirmButtonText: 'Yes, delete it',
      background: '#111827', color: '#F9FAFB'
    });
    if (result.isConfirmed) {
      try {
        await api.delete(`/properties/${id}`);
        setProperties(prev => prev.filter(p => p._id !== id));
        Swal.fire({ icon: 'success', title: 'Deleted!', background: '#111827', color: '#F9FAFB', timer: 1500, showConfirmButton: false });
      } catch (e) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete', background: '#111827', color: '#F9FAFB' });
      }
    }
  };

  const handleReply = async (id) => {
    const { value: text } = await Swal.fire({
      input: 'textarea', inputLabel: 'Reply to Enquiry', inputPlaceholder: 'Type your message here...',
      inputAttributes: { 'aria-label': 'Reply text' }, showCancelButton: true,
      background: '#111827', color: '#F9FAFB', confirmButtonColor: '#2563EB'
    });
    if (text) {
      try {
        await api.put(`/enquiries/${id}/reply`, { reply: text });
        fetchData();
        Swal.fire({ icon: 'success', title: 'Reply Sent', background: '#111827', color: '#F9FAFB', timer: 1500, showConfirmButton: false });
      } catch {}
    }
  };

  const TABS = [
    { id: 'inventory', label: 'My Properties', icon: Home },
    { id: 'enquiries', label: 'Enquiry Inbox', icon: MessageSquare },
    { id: 'insights', label: 'Performance', icon: BarChart },
    { id: 'profile', label: 'Profile Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row gap-8">
        
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="glass border border-white/7 rounded-2xl p-6 text-center mb-6 relative overflow-hidden">
            {user?.premiumPlan?.isActive && (
              <div className="absolute top-0 left-0 right-0 h-1 gradient-gold animate-pulse-glow" />
            )}
            <div className="w-20 h-20 rounded-full mx-auto overflow-hidden gradient-blue flex items-center justify-center text-3xl font-bold text-white mb-3 shadow-[0_0_20px_rgba(37,99,235,0.4)] border-2 border-white/10">
              {user?.profilePic ? (
                <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                user?.name?.[0]?.toUpperCase()
              )}
            </div>
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-sm text-gray-400 mb-2">{user?.email}</p>
            <div className="flex justify-center gap-2">
              <span className="badge badge-green capitalize">{user?.role}</span>
              {user?.premiumPlan?.isActive && <span className="badge badge-gold">Premium</span>}
            </div>
          </div>

          <button onClick={() => navigate('/post-property')} className="w-full btn-gold py-3 justify-center mb-6 shadow-lg shadow-amber-500/20">
            <PlusCircle size={18} /> Add New Listing
          </button>

          <div className="glass border border-white/7 rounded-2xl p-2 flex flex-col gap-1">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === t.id ? 'gradient-blue text-white shadow-lg shadow-blue-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                <div className="flex items-center gap-3">
                  <t.icon size={18} className={activeTab === t.id ? 'text-white' : 'text-gray-500'} />
                  {t.label}
                </div>
                {t.id === 'enquiries' && enquiries.filter(e=>e.status==='new').length > 0 && (
                  <span className="bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                    {enquiries.filter(e=>e.status==='new').length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {!user?.premiumPlan?.isActive && (
            <div className="glass border border-amber-500/30 bg-amber-500/5 rounded-2xl p-4 text-center mt-6">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mx-auto mb-2 shadow-lg min-h-[40px]">
                <span className="text-white font-black text-lg">PRO</span>
              </div>
              <h3 className="text-white font-bold mb-1">Boost Properties</h3>
              <p className="text-gray-400 text-xs mb-3">Get up to 5x more views with a Premium subscription.</p>
              <button onClick={() => navigate('/plans')} className="w-full btn-gold py-2 text-sm justify-center">
                Upgrade Now
              </button>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1">
          {activeTab === 'inventory' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">My Properties</h2>
                <span className="text-gray-400 text-sm">{properties.length} active listings</span>
              </div>
              
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {[1,2,3,4].map(i => <div key={i} className="h-64 bg-gray-800 rounded-2xl animate-pulse"/>)}
                </div>
              ) : properties.length === 0 ? (
                <div className="text-center py-20 glass rounded-2xl border border-white/7">
                  <Home size={48} className="text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-300 text-lg font-medium">You haven't listed any properties yet</p>
                  <p className="text-gray-500 text-sm mt-2 mb-6">List your property for free and reach millions of buyers.</p>
                  <button onClick={() => navigate('/post-property')} className="btn-primary text-sm inline-flex">Post Free Property</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {properties.map(prop => (
                    <div key={prop._id} className="glass border border-white/7 rounded-xl overflow-hidden group">
                      <div className="h-40 relative">
                        <img src={prop.images?.[0]?.url || 'https://placehold.co/400x200/111827/374151'} alt={prop.title} className="w-full h-full object-cover" />
                        <div className="absolute top-2 left-2 flex gap-1">
                          <span className={`badge ${prop.status==='active'?'badge-green':prop.status==='pending'?'badge-gold':'badge-red'}`}>
                            {prop.status.toUpperCase()}
                          </span>
                          {prop.isPremium && <span className="badge badge-gold shadow-lg"><Zap size={10} className="mr-1"/>PROMOTED</span>}
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-white line-clamp-1">{prop.title}</h3>
                        <p className="text-xs text-gray-400 mb-3">{prop.address?.locality}, {prop.address?.city}</p>
                        <div className="flex items-center justify-between text-xs text-gray-300 mb-4 bg-[#0A0F1E] p-2 rounded-lg">
                          <div className="text-center"><p className="text-gray-500 mb-0.5">Price</p><p className="font-semibold text-white">₹{prop.price.toLocaleString('en-IN')}</p></div>
                          <div className="text-center border-l border-white/10 pl-4"><p className="text-gray-500 mb-0.5">Enquiries</p><p className="font-semibold text-white">{prop.enquiryCount}</p></div>
                        </div>
                        <div className="flex gap-2">
                          <Link to={`/property/${prop._id}`} className="flex-1 btn-secondary py-2 justify-center text-xs"><Eye size={14}/> View</Link>
                          <Link to={`/edit-property/${prop._id}`} className="flex-1 border border-white/10 bg-white/5 hover:bg-white/10 text-gray-300 py-2 rounded-lg flex items-center justify-center gap-2 text-xs transition-colors"><Edit size={14}/> Edit</Link>
                          <button onClick={()=>handleDelete(prop._id)} className="w-10 h-9 flex items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all group" title="Delete Listing">
                            <Trash2 size={14} className="group-hover:scale-110 transition-transform" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'enquiries' && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Inbox / Enquiries</h2>
              <div className="space-y-4">
                {enquiries.length === 0 && !loading && (
                   <div className="text-center py-16 glass rounded-2xl border border-white/7">
                     <MessageSquare size={48} className="text-gray-700 mx-auto mb-4" />
                     <p className="text-gray-400">No enquiries received yet.</p>
                   </div>
                )}
                {enquiries.map(enq => (
                  <div key={enq._id} className="glass border border-white/7 rounded-2xl p-5 relative overflow-hidden">
                    {enq.status === 'new' && <div className="absolute left-0 top-0 bottom-0 w-1 gradient-green" />}
                    <div className="flex flex-col md:flex-row gap-5">
                      {/* Sender Info */}
                      <div className="md:w-1/3 border-b md:border-b-0 md:border-r border-white/10 pb-4 md:pb-0 md:pr-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                            {enq.name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">{enq.name}</p>
                            <p className="text-xs text-gray-400">{enq.email}</p>
                          </div>
                        </div>
                        <p className="text-xs text-gray-300 font-mono bg-[#0A0F1E] py-1 px-2 rounded inline-block">{enq.phone || 'No phone provided'}</p>
                      </div>
                      {/* Message and actions */}
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <p className="text-xs font-semibold text-blue-400">Re: {enq.property?.title}</p>
                          <span className={`badge text-[10px] ${enq.status==='new'?'badge-green':enq.status==='replied'?'badge-blue':'bg-gray-800 text-gray-300'}`}>
                            {enq.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300 bg-[#0A0F1E] p-3 rounded-lg mb-4">"{enq.message}"</p>
                        
                        {enq.reply ? (
                          <div className="border border-green-500/30 bg-green-500/5 rounded-lg p-3 text-sm">
                            <p className="text-xs text-green-400 font-semibold mb-1">Your Reply:</p>
                            <p className="text-gray-300">{enq.reply}</p>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button onClick={()=>handleReply(enq._id)} className="btn-primary py-1.5 px-4 text-xs">Reply to Enquiry</button>
                            {enq.status === 'new' && (
                              <button onClick={()=>api.put(`/enquiries/${enq._id}/read`).then(fetchData)} className="btn-secondary py-1.5 px-4 text-xs">Mark Read</button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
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

export default SellerDashboard;
