import React, { useState, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../lib/api';
import { User, Phone, Mail, FileText, Globe, Briefcase, Camera, Trash2, CheckCircle, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';

const ProfileSettings = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    agencyName: user?.agencyName || '',
    website: user?.website || '',
    reraLicense: user?.reraLicense || '',
    profilePic: user?.profilePic || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Show local preview immediately
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, profilePic: reader.result }));
    };
    reader.readAsDataURL(file);

    // Upload to server
    setUploading(true);
    const data = new FormData();
    data.append('avatar', file);

    try {
      const res = await api.put('/api/auth/upload-avatar', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateUser(res.data.user);
      setFormData(prev => ({ ...prev, profilePic: res.data.profilePic }));
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Profile picture updated',
        showConfirmButton: false,
        timer: 2000,
        background: '#111827',
        color: '#F9FAFB'
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: 'Could not upload image. Please try again.',
        background: '#111827',
        color: '#F9FAFB'
      });
    } finally {
      setUploading(false);
    }
  };

  const handleUpdatePic = () => {
    fileInputRef.current?.click();
  };

  const handleRemovePic = async () => {
    const result = await Swal.fire({
      title: 'Remove Picture?',
      text: "This will reset to your initials.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#374151',
      confirmButtonText: 'Yes, remove it',
      background: '#111827',
      color: '#F9FAFB'
    });

    if (result.isConfirmed) {
      try {
        await api.put('/api/auth/profile', { ...formData, profilePic: '' });
        setFormData(prev => ({ ...prev, profilePic: '' }));
        // syncUser removed - reverting to original state
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Picture removed',
          showConfirmButton: false,
          timer: 2000,
          background: '#111827',
          color: '#F9FAFB'
        });
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to remove picture',
          background: '#111827',
          color: '#F9FAFB'
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/api/auth/profile', formData);
      // syncUser removed - reverting to original state
      Swal.fire({
        icon: 'success',
        title: 'Profile Updated',
        text: 'Your changes have been saved successfully.',
        background: '#111827',
        color: '#F9FAFB',
        confirmButtonColor: '#2563EB',
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: err.response?.data?.message || 'Something went wrong',
        background: '#111827',
        color: '#F9FAFB'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass border border-white/7 rounded-2xl p-6 md:p-10 max-w-4xl shadow-2xl overflow-hidden relative">
      <div className="absolute top-0 left-0 right-0 h-1 gradient-blue" />
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* Left: Avatar Management */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative group">
            <div className={`w-32 h-32 rounded-full overflow-hidden border-4 ${uploading ? 'border-blue-500 animate-pulse' : 'border-white/5'} shadow-2xl transition-all duration-300 group-hover:border-blue-500/30`}>
              {formData.profilePic ? (
                <img src={formData.profilePic} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full gradient-blue flex items-center justify-center text-4xl font-black text-white">
                  {formData.name?.[0]?.toUpperCase()}
                </div>
              )}
              {uploading && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <Loader2 size={24} className="text-white animate-spin" />
                </div>
              )}
            </div>
            <button 
              type="button"
              onClick={handleUpdatePic}
              className="absolute bottom-1 right-1 p-2 rounded-full gradient-blue text-white shadow-lg shadow-blue-500/40 hover:scale-110 active:scale-95 transition-all"
            >
              <Camera size={18} />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
          </div>
          
          <div className="flex flex-col gap-2 w-full">
            <button 
              type="button"
              onClick={handleUpdatePic}
              className="text-[11px] font-bold text-blue-400 hover:text-white transition-colors uppercase tracking-wider"
            >
              Update Photo
            </button>
            {formData.profilePic && (
              <button 
                type="button"
                onClick={handleRemovePic}
                className="text-[11px] font-bold text-red-500 hover:text-white transition-colors flex items-center justify-center gap-1 uppercase tracking-wider"
              >
                <Trash2 size={10} /> Remove
              </button>
            )}
          </div>
        </div>

        {/* Right: Personal & Professional Forms */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="md:col-span-2 border-b border-white/5 pb-4 mb-2">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <User size={18} className="text-blue-500" /> Personal Identity
              </h3>
            </div>
            
            <div>
              <label className="label-text text-gray-400">Username / Full Name *</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                <input 
                  type="text" 
                  name="name" 
                  className="input-dark pl-11" 
                  value={formData.name} 
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label-text text-gray-400">Contact No (Phone) *</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                <input 
                  type="text" 
                  name="phone" 
                  className="input-dark pl-11" 
                  value={formData.phone} 
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="label-text text-gray-500">Email Address (Locked)</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-700" size={16} />
                <input 
                  type="email" 
                  defaultValue={user?.email} 
                  disabled 
                  className="input-dark pl-11 opacity-40 cursor-not-allowed border-dashed bg-transparent" 
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="label-text text-gray-400">Bio / About Me</label>
              <div className="relative">
                <FileText className="absolute left-4 top-4 text-gray-500" size={18} />
                <textarea 
                  name="bio"
                  placeholder="Tell us about yourself..."
                  className="input-dark pl-11 min-h-[100px] py-4"
                  value={formData.bio}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Business Info (Conditional for Agents/Builders/Sellers) */}
            {(user?.role !== 'buyer') && (
              <>
                <div className="md:col-span-2 border-b border-white/5 pb-4 mb-2 mt-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Briefcase size={18} className="text-blue-500" /> Professional Details
                  </h3>
                </div>
                
                <div>
                  <label className="label-text text-gray-400">Agency / Business Name</label>
                  <input 
                    type="text" 
                    name="agencyName" 
                    className="input-dark" 
                    value={formData.agencyName} 
                    onChange={handleChange}
                    placeholder="e.g. Skyline Realty"
                  />
                </div>

                <div>
                  <label className="label-text text-gray-400">Personal/Business Website</label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input 
                      type="url" 
                      name="website" 
                      className="input-dark pl-11" 
                      value={formData.website} 
                      onChange={handleChange}
                      placeholder="https://..."
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="pt-6 border-t border-white/5 flex justify-end">
            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary py-3 px-10 flex items-center gap-2 font-bold transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <CheckCircle size={18} /> Save Profile Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileSettings;
