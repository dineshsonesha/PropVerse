import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { Building, Eye, EyeOff, Loader } from 'lucide-react';
import Swal from 'sweetalert2';

const ROLES = [
  { value: 'buyer', label: 'Buyer', desc: 'Looking to buy or rent property' },
  { value: 'seller', label: 'Owner', desc: 'Have a property to sell/rent' },
  { value: 'agent', label: 'Agent', desc: 'Real estate professional' },
  { value: 'builder', label: 'Builder', desc: 'Developer / builder' },
];

const RegisterPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    role: searchParams.get('role') || 'buyer',
    agencyName: '',
  });

  const update = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      Swal.fire({ icon: 'error', title: 'Passwords do not match', background: '#111827', color: '#F9FAFB', confirmButtonColor: '#2563EB' });
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        name: form.name, email: form.email, phone: form.phone,
        password: form.password, role: form.role, agencyName: form.agencyName,
      });
      login(res.data.user, res.data.accessToken, res.data.refreshToken);
      Swal.fire({ icon: 'success', title: 'Welcome to PropVerse!', text: `You're registered as a ${form.role}.`, background: '#111827', color: '#F9FAFB', confirmButtonColor: '#2563EB', timer: 2000, showConfirmButton: false });
      setTimeout(() => navigate(`/dashboard/${res.data.user.role}`), 2200);
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Registration Failed', text: err.response?.data?.message || 'Something went wrong', background: '#111827', color: '#F9FAFB', confirmButtonColor: '#2563EB' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl gradient-blue flex items-center justify-center"><Building size={22} className="text-white" /></div>
            <span className="text-2xl font-black"><span className="gradient-text">Prop</span><span className="text-white">Verse</span></span>
          </Link>
          <h2 className="text-2xl font-bold text-white">Create your account</h2>
          <p className="text-gray-400 text-sm mt-1">Join 2.5M+ users on India's #1 property portal</p>
        </div>

        <div className="glass border border-white/7 rounded-2xl p-7 shadow-2xl">
          {/* Role Selection */}
          <div className="mb-5">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 block">I am a...</label>
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map(r => (
                <button key={r.value} type="button" onClick={() => update('role', r.value)}
                  className={`text-left p-3 rounded-xl border transition-all ${form.role === r.value ? 'border-blue-500 bg-blue-500/10' : 'border-white/7 glass-light hover:border-white/20'}`}>
                  <p className={`text-sm font-semibold ${form.role === r.value ? 'text-blue-400' : 'text-white'}`}>{r.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{r.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Full Name *</label>
                <input type="text" required value={form.name} onChange={e => update('name', e.target.value)} className="input-dark" placeholder="John Doe" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Phone</label>
                <input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} className="input-dark" placeholder="+91 98765 43210" />
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1 block">Email *</label>
              <input type="email" required value={form.email} onChange={e => update('email', e.target.value)} className="input-dark" placeholder="you@example.com" />
            </div>

            {(form.role === 'agent' || form.role === 'builder') && (
              <div>
                <label className="text-xs text-gray-400 mb-1 block">{form.role === 'builder' ? 'Builder / Company Name' : 'Agency Name'}</label>
                <input type="text" value={form.agencyName} onChange={e => update('agencyName', e.target.value)} className="input-dark" placeholder="Company name" />
              </div>
            )}

            <div>
              <label className="text-xs text-gray-400 mb-1 block">Password *</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={e => update('password', e.target.value)} className="input-dark pr-10" placeholder="Min 6 characters" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Confirm Password *</label>
              <input type="password" required value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} className="input-dark" placeholder="Repeat password" />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
              {loading ? <><Loader size={18} className="animate-spin" /> Creating Account...</> : 'Create Free Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-5">
            Already have an account? <Link to="/login" className="text-blue-400 hover:underline font-semibold">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
