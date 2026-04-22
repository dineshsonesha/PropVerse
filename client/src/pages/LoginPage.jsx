import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { Building, Eye, EyeOff, Loader } from 'lucide-react';
import Swal from 'sweetalert2';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.user, res.data.accessToken, res.data.refreshToken);
      Swal.fire({ icon: 'success', title: `Welcome back, ${res.data.user.name?.split(' ')[0]}!`, background: '#111827', color: '#F9FAFB', confirmButtonColor: '#2563EB', timer: 1800, showConfirmButton: false });
      setTimeout(() => navigate(`/dashboard/${res.data.user.role}`), 1900);
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Login Failed', text: err.response?.data?.message || 'Invalid credentials', background: '#111827', color: '#F9FAFB', confirmButtonColor: '#2563EB' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl gradient-blue flex items-center justify-center"><Building size={22} className="text-white" /></div>
            <span className="text-2xl font-black"><span className="gradient-text">Prop</span><span className="text-white">Verse</span></span>
          </Link>
          <h2 className="text-2xl font-bold text-white">Welcome back</h2>
          <p className="text-gray-400 text-sm mt-1">Sign in to your PropVerse account</p>
        </div>

        <div className="glass border border-white/7 rounded-2xl p-7 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Email Address</label>
              <input type="email" required value={form.email} onChange={e => setForm(p=>({...p, email: e.target.value}))} className="input-dark" placeholder="you@example.com" autoComplete="email" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={e => setForm(p=>({...p, password: e.target.value}))} className="input-dark pr-10" placeholder="Your password" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                  {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>

            {/* Demo users */}
            <div className="glass-light rounded-xl p-3 text-xs">
              <p className="text-gray-400 mb-2 font-semibold">Quick Demo Login:</p>
              {[['admin@realestate.com', 'Admin@1234', 'Admin'], ['buyer@demo.com', 'Demo@1234', 'Buyer']].map(([email, pass, role]) => (
                <button key={role} type="button" onClick={() => setForm({ email, password: pass })}
                  className="mr-2 mb-1 badge badge-blue hover:opacity-80 transition-opacity cursor-pointer">
                  {role}
                </button>
              ))}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <><Loader size={18} className="animate-spin" /> Signing In...</> : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-5">
            Don't have an account? <Link to="/register" className="text-blue-400 hover:underline font-semibold">Register Free</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
