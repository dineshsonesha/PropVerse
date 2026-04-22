import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../lib/api';
import { LayoutDashboard, Users, Home, Settings, Search, CheckCircle, XCircle, Trash2, Ban } from 'lucide-react';
import Swal from 'sweetalert2';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [properties, setProperties] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'overview') {
        const res = await api.get('/admin/stats');
        setStats(res.data.stats);
      } else if (activeTab === 'properties') {
        const res = await api.get('/admin/properties');
        setProperties(res.data.properties);
      } else if (activeTab === 'users') {
        const res = await api.get('/admin/users');
        setUsers(res.data.users);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const moderateProperty = async (id, status) => {
    try {
      await api.put(`/admin/properties/${id}`, { status });
      Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: `Property marked as ${status}`, showConfirmButton: false, timer: 1500 });
      fetchData();
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Action failed', background: '#111827', color: '#FFF' });
    }
  };

  const deleteProperty = async (id) => {
    const result = await Swal.fire({
      title: 'Delete Property?', text: "This will permanently remove the listing.", icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#EF4444', cancelButtonColor: '#374151', confirmButtonText: 'Yes, delete it',
      background: '#111827', color: '#F9FAFB'
    });
    if (result.isConfirmed) {
      try {
        await api.delete(`/properties/${id}`);
        Swal.fire({ icon: 'success', title: 'Deleted!', background: '#111827', color: '#F9FAFB', timer: 1500, showConfirmButton: false });
        fetchData();
      } catch (e) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete', background: '#111827', color: '#F9FAFB' });
      }
    }
  };

  const moderateUser = async (id, isActive) => {
    try {
      await api.put(`/admin/users/${id}`, { isActive });
      Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: `User ${isActive ? 'activated' : 'banned'}`, showConfirmButton: false, timer: 1500 });
      fetchData();
    } catch (e) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Action failed', background: '#111827', color: '#FFF' });
    }
  };

  const TABS = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'properties', label: 'Properties', icon: Home },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <div className="min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row gap-8">
        
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="glass border border-white/7 rounded-2xl p-6 text-center mb-6">
            <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center text-3xl font-bold text-white mb-3 shadow-[0_0_20px_rgba(225,29,72,0.4)]">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-sm text-gray-400 mb-2">{user?.email}</p>
            <span className="badge bg-red-500 text-white uppercase tracking-wider">{user?.role}</span>
          </div>

          <div className="glass border border-white/7 rounded-2xl p-2 flex flex-col gap-1">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === t.id ? 'bg-white/10 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                <t.icon size={18} className={activeTab === t.id ? 'text-white' : 'text-gray-500'} />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          {loading ? (
            <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-white/20 border-t-red-500 rounded-full animate-spin" /></div>
          ) : (
            <>
              {activeTab === 'overview' && stats && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6">Platform Overview</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {[
                       { label: 'Total Users', value: stats.totalUsers },
                       { label: 'Active Properties', value: stats.activeProperties },
                       { label: 'Pending Pts', value: stats.pendingProperties },
                       { label: 'Enquiries', value: stats.totalEnquiries },
                    ].map((s, i) => (
                      <div key={i} className="glass p-5 rounded-2xl border border-white/7 text-center">
                        <p className="text-3xl font-black text-white mb-1">{s.value}</p>
                        <p className="text-xs text-gray-400 uppercase tracking-wider">{s.label}</p>
                      </div>
                    ))}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="glass p-6 rounded-2xl border border-white/7">
                      <h3 className="font-bold text-white mb-4">User Roles</h3>
                      <div className="space-y-3">
                         {Object.entries(stats.userBreakdown || {}).map(([role, count]) => (
                            <div key={role} className="flex justify-between items-center text-sm">
                               <span className="text-gray-300 capitalize">{role}</span>
                               <span className="font-bold text-white">{count}</span>
                            </div>
                         ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'properties' && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6">Property Moderation</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-400">
                      <thead className="text-xs text-gray-500 uppercase bg-white/5">
                        <tr>
                          <th className="px-4 py-3 rounded-tl-lg">Property</th>
                          <th className="px-4 py-3">Owner</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 rounded-tr-lg">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {properties.map(p => (
                          <tr key={p._id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="px-4 py-3">
                               <Link to={`/property/${p._id}`} className="font-semibold text-white hover:text-blue-400 max-w-[200px] truncate block">{p.title}</Link>
                               <span className="text-xs text-gray-500">{p.address?.city}</span>
                            </td>
                            <td className="px-4 py-3">
                               <span>{p.owner?.name}</span><br/>
                               <span className="text-[10px] text-gray-500">{p.owner?.email}</span>
                            </td>
                            <td className="px-4 py-3">
                               <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${p.status === 'active' ? 'bg-green-500/20 text-green-400' : p.status === 'rejected' ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
                                  {p.status}
                               </span>
                            </td>
                            <td className="px-4 py-3 flex gap-2">
                               {p.status !== 'active' && <button onClick={() => moderateProperty(p._id, 'active')} className="text-green-400 hover:text-green-300 p-1 bg-green-500/10 rounded" title="Approve"><CheckCircle size={16}/></button>}
                               {p.status !== 'rejected' && <button onClick={() => moderateProperty(p._id, 'rejected')} className="text-orange-400 hover:text-orange-300 p-1 bg-orange-500/10 rounded" title="Reject"><XCircle size={16}/></button>}
                               <button onClick={() => deleteProperty(p._id)} className="text-red-400 hover:text-red-300 p-1 bg-red-500/10 rounded" title="Delete Listing"><Trash2 size={16}/></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'users' && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6">User Management</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-400">
                      <thead className="text-xs text-gray-500 uppercase bg-white/5">
                        <tr>
                          <th className="px-4 py-3 rounded-tl-lg">User</th>
                          <th className="px-4 py-3">Role</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 rounded-tr-lg">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u._id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="px-4 py-3">
                               <div className="font-semibold text-white">{u.name}</div>
                               <div className="text-xs text-gray-500">{u.email}</div>
                            </td>
                            <td className="px-4 py-3 capitalize">{u.role}</td>
                            <td className="px-4 py-3">
                               {u.isActive ? <span className="text-green-400 text-xs flex items-center gap-1"><CheckCircle size={12}/> Active</span> : <span className="text-red-500 text-xs flex items-center gap-1"><Ban size={12}/> Banned</span>}
                            </td>
                            <td className="px-4 py-3 flex gap-2">
                               {u.role !== 'admin' && (
                                   u.isActive 
                                   ? <button onClick={() => moderateUser(u._id, false)} className="text-red-400 hover:text-red-300 p-1 bg-red-500/10 rounded text-xs">Ban</button>
                                   : <button onClick={() => moderateUser(u._id, true)} className="text-green-400 hover:text-green-300 p-1 bg-green-500/10 rounded text-xs">Unban</button>
                               )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
