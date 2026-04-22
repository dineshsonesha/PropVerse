import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, Check, Zap, Star, ArrowRight, Shield, Loader, Copy, ExternalLink, BadgeCheck } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import Swal from 'sweetalert2';

const PlansPage = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [activeSub, setActiveSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const plansRes = await api.get('/plans');
      setPlans(plansRes.data.plans || []);
      if (user) {
        const subRes = await api.get('/plans/my-subscription');
        setActiveSub(subRes.data.subscription);
      }
    } catch { }
    finally { setLoading(false); }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => { resolve(true); };
      script.onerror = () => { resolve(false); };
      document.body.appendChild(script);
    });
  };

  const handleSubscribe = async (planId) => {
    if (!user) { navigate('/login'); return; }
    if (!['seller', 'agent', 'builder', 'admin'].includes(user.role)) {
      Swal.fire({ icon: 'info', title: 'For Professionals', text: 'Switch your role to access premium plans.', background: '#111827', color: '#F9FAFB' });
      return;
    }
    
    setVerifying(true);
    try {
      const res = await api.post('/plans/initiate', { planId });
      const { orderId, amount, key } = res.data;

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        Swal.fire({ icon: 'error', title: 'SDK Error', text: 'Razorpay SDK failed to load. Check your connection.', background: '#111827', color: '#F9FAFB' });
        setVerifying(false);
        return;
      }

      const options = {
        key: key, 
        amount: amount * 100, // paise
        currency: "INR",
        name: "PropVerse Premium",
        description: `${user.role.toUpperCase()} Premium Plan`,
        order_id: orderId,
        handler: async function (response) {
          try {
            const verifyRes = await api.post('/plans/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            Swal.fire({ icon: 'success', title: 'Premium Activated! 🎉', text: verifyRes.data.message, background: '#111827', color: '#F9FAFB', confirmButtonColor: '#2563EB' });
            
            const updatedUser = { ...user, premiumPlan: { isActive: true, expiresAt: verifyRes.data.expiresAt } };
            updateUser(updatedUser);
            fetchData();
          } catch (err) {
            Swal.fire({ icon: 'error', title: 'Verification Failed', text: err.response?.data?.message || 'Could not verify payment', background: '#111827', color: '#F9FAFB' });
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone || "9999999999",
        },
        theme: {
          color: "#2563eb",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Failed to initiate', background: '#111827', color: '#F9FAFB' });
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader size={36} className="text-blue-400 animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 xl:px-20">

        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-5 py-2 rounded-full text-sm font-semibold text-amber-300 mb-6">
            <Crown size={16} className="fill-amber-400 text-amber-400" />
            Premium Subscription
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-6">
            Boost Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Properties</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-3xl mx-auto font-light leading-relaxed">
            Get priority listing, premium badges, and boosted visibility. Your properties appear first in search results and recommendations.
          </p>
        </div>

        {/* Active Subscription Banner */}
        {activeSub && (
          <div className="mb-12 p-6 rounded-2xl border border-green-500/30 bg-green-500/5 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <BadgeCheck size={24} className="text-green-400" />
              <h3 className="text-xl font-bold text-green-300">Active Premium Subscription</h3>
            </div>
            <p className="text-gray-300">
              Your <span className="font-bold text-white capitalize">{activeSub.plan}</span> plan is active until{' '}
              <span className="font-bold text-white">{new Date(activeSub.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </p>
            <p className="text-green-400/70 text-sm mt-2">All your properties are being prioritized in search results</p>
          </div>
        )}



        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {plans.map((plan) => {
            const isYearly = plan.id === 'yearly';
            const isActive = activeSub?.plan === plan.id;

            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-8 border transition-all duration-300 hover:scale-[1.02] ${
                  isYearly
                    ? 'bg-gradient-to-b from-amber-500/10 to-[#111827] border-amber-500/40 shadow-[0_0_40px_rgba(245,158,11,0.1)]'
                    : 'bg-[#111827] border-white/10'
                }`}
              >
                {/* Popular badge */}
                {isYearly && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-6 py-1.5 rounded-full shadow-lg">
                    MOST POPULAR — SAVE ₹201
                  </div>
                )}

                {/* Active indicator */}
                {isActive && (
                  <div className="absolute top-4 right-4">
                    <span className="badge badge-green text-xs flex items-center gap-1">
                      <BadgeCheck size={12} /> ACTIVE
                    </span>
                  </div>
                )}

                <div className="text-center mb-8">
                  <div className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center ${isYearly ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-gradient-to-br from-blue-600 to-indigo-600'}`}>
                    {isYearly ? <Crown size={28} className="text-white" /> : <Zap size={28} className="text-white" />}
                  </div>
                  <h3 className="text-2xl font-black text-white mb-1">{plan.name}</h3>
                  <div className="flex items-baseline justify-center gap-1 mt-4">
                    <span className="text-5xl font-black text-white">₹{plan.price.toLocaleString('en-IN')}</span>
                    <span className="text-gray-400 text-lg">/{isYearly ? 'year' : 'month'}</span>
                  </div>
                  {isYearly && (
                    <p className="text-amber-400 text-sm font-semibold mt-2">
                      Just ₹{Math.round(plan.price / 12)}/month
                    </p>
                  )}
                </div>

                {/* Features */}
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-gray-300 text-sm">
                      <Check size={18} className={`flex-shrink-0 mt-0.5 ${isYearly ? 'text-amber-400' : 'text-blue-400'}`} />
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                {isActive ? (
                  <div className="w-full py-4 rounded-2xl text-center font-semibold text-green-400 bg-green-500/10 border border-green-500/30">
                    Currently Active
                  </div>
                ) : activeSub ? (
                  <div className="w-full py-4 rounded-2xl text-center font-semibold text-gray-500 bg-white/5 border border-white/10 cursor-not-allowed">
                    Already Subscribed
                  </div>
                ) : (
                  <button
                    onClick={() => handleSubscribe(plan.id)}
                    className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
                      isYearly
                        ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:shadow-[0_0_30px_rgba(245,158,11,0.3)] hover:scale-[1.02]'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-[0_0_30px_rgba(37,99,235,0.3)] hover:scale-[1.02]'
                    } ${verifying ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {verifying ? 'Processing...' : <><Zap size={20} /> Subscribe Now</>}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Info for buyers */}
        {user && user.role === 'buyer' && (
          <div className="mt-12 text-center p-6 glass border border-white/7 rounded-2xl max-w-2xl mx-auto">
            <p className="text-gray-400">
              Premium subscriptions are available for <span className="text-white font-semibold">Sellers, Agents</span> and <span className="text-white font-semibold">Builders</span> to boost their property listings.
            </p>
          </div>
        )}

        {/* Trust indicators */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
          {[
            { icon: Shield, title: 'Secure Payments', desc: 'Pay via Google Pay UPI — fully secure' },
            { icon: Zap, title: 'Instant Activation', desc: 'Premium starts as soon as payment is verified' },
            { icon: Star, title: 'Cancel Anytime', desc: 'No auto-renewal, pay only when you want' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="text-center">
              <Icon size={24} className="text-blue-400 mx-auto mb-2" />
              <p className="text-white font-semibold text-sm">{title}</p>
              <p className="text-gray-500 text-xs mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PlansPage;
