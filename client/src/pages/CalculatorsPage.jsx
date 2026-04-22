import React, { useState, useCallback } from 'react';
import { Calculator, TrendingDown, IndianRupee, Percent, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const CalculatorsPage = () => {
  const [form, setForm] = useState({ principal: 5000000, rate: 8.5, tenure: 20 });
  const [stamptduty, setStampduty] = useState({ value: 5000000, state: 'Maharashtra' });

  const emi = useCallback(() => {
    const P = Number(form.principal), r = Number(form.rate) / 12 / 100, n = Number(form.tenure) * 12;
    if (!P || !r || !n) return { emi: 0, totalInterest: 0, totalAmount: 0, schedule: [] };
    const emiVal = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalAmount = emiVal * n;
    const totalInterest = totalAmount - P;

    // Generate yearly amortization data
    let remaining = P;
    const schedule = [];
    for (let year = 1; year <= Math.min(form.tenure, 20); year++) {
      let yearInterest = 0, yearPrincipal = 0;
      for (let m = 0; m < 12; m++) {
        const interestPart = remaining * r;
        const principalPart = emiVal - interestPart;
        yearInterest += interestPart;
        yearPrincipal += principalPart;
        remaining = Math.max(0, remaining - principalPart);
      }
      schedule.push({ year: `Yr ${year}`, principal: Math.round(yearPrincipal), interest: Math.round(yearInterest) });
    }
    return { emi: Math.round(emiVal), totalInterest: Math.round(totalInterest), totalAmount: Math.round(totalAmount), schedule };
  }, [form]);

  const { emi: emiAmount, totalInterest, totalAmount, schedule } = emi();
  const formatINR = (n) => n >= 10000000 ? `₹${(n/10000000).toFixed(2)} Cr` : n >= 100000 ? `₹${(n/100000).toFixed(1)} L` : `₹${n.toLocaleString('en-IN')}`;

  const stampRates = { 'Maharashtra': 5, 'Delhi': 6, 'Karnataka': 5.6, 'Gujarat': 4.9, 'Tamil Nadu': 7 };
  const stampDuty = Math.round(stamptduty.value * (stampRates[stamptduty.state] || 5) / 100);
  const regCharge = Math.round(stamptduty.value * 0.01);

  const pieData = [
    { name: 'Principal', value: Number(form.principal) },
    { name: 'Interest', value: totalInterest },
  ];

  return (
    <div className="min-h-screen py-16">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 xl:px-20">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black text-white mb-2">Financial Calculators</h1>
          <p className="text-gray-400">Plan your home purchase with precision</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* EMI Calculator */}
          <div className="glass border border-white/7 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2"><Calculator size={20} className="text-blue-400" /> EMI Calculator</h2>

            <div className="space-y-5">
              {[
                { label: 'Loan Amount', key: 'principal', min: 100000, max: 100000000, step: 100000, icon: IndianRupee, format: formatINR },
                { label: 'Interest Rate (% p.a.)', key: 'rate', min: 5, max: 20, step: 0.1, icon: Percent, format: v => `${v}%` },
                { label: 'Tenure (years)', key: 'tenure', min: 1, max: 30, step: 1, icon: Calendar, format: v => `${v} yrs` },
              ].map(({ label, key, min, max, step, icon: Icon, format }) => (
                <div key={key}>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-gray-400 font-medium flex items-center gap-1.5"><Icon size={14} className="text-blue-400" />{label}</label>
                    <span className="text-sm font-bold text-white">{format(form[key])}</span>
                  </div>
                  <input type="range" min={min} max={max} step={step} value={form[key]}
                    onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    className="w-full h-2 bg-gray-700 rounded-full appearance-none cursor-pointer accent-blue-500" />
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>{format(min)}</span><span>{format(max)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Results */}
            <div className="mt-6 p-5 rounded-xl" style={{ background: 'linear-gradient(135deg, #1E3A8A, #1D4ED8)' }}>
              <p className="text-blue-200 text-sm mb-1">Monthly EMI</p>
              <p className="text-4xl font-black text-white">{formatINR(emiAmount)}</p>
              <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/20">
                <div>
                  <p className="text-blue-200 text-xs">Total Interest</p>
                  <p className="text-white font-bold text-sm">{formatINR(totalInterest)}</p>
                </div>
                <div>
                  <p className="text-blue-200 text-xs">Total Amount</p>
                  <p className="text-white font-bold text-sm">{formatINR(totalAmount)}</p>
                </div>
              </div>
            </div>

            {/* Pie chart */}
            <div className="mt-4 flex gap-4 items-center">
              <PieChart width={100} height={100}>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={30} outerRadius={45} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={i === 0 ? '#2563EB' : '#F59E0B'} />)}
                </Pie>
              </PieChart>
              <div className="text-xs space-y-1.5">
                <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-blue-500" /><span className="text-gray-400">Principal ({Math.round(form.principal / totalAmount * 100)}%)</span></div>
                <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-amber-500" /><span className="text-gray-400">Interest ({Math.round(totalInterest / totalAmount * 100)}%)</span></div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Amortization Chart */}
            <div className="glass border border-white/7 rounded-2xl p-6">
              <h2 className="text-base font-bold text-white mb-4">Yearly Breakdown</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={schedule.slice(0, 10)} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                  <XAxis dataKey="year" tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                  <YAxis tickFormatter={v => `₹${(v/100000).toFixed(0)}L`} tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                  <Tooltip formatter={(val) => [formatINR(val)]} contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px', color: '#F9FAFB' }} />
                  <Bar dataKey="principal" name="Principal" fill="#2563EB" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="interest" name="Interest" fill="#F59E0B" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Stamp Duty */}
            <div className="glass border border-white/7 rounded-2xl p-6">
              <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2"><TrendingDown size={18} className="text-amber-400" /> Stamp Duty Estimator</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Property Value</label>
                  <input type="number" value={stamptduty.value} onChange={e => setStampduty(p => ({ ...p, value: Number(e.target.value) }))} className="input-dark text-sm" placeholder="Property value in ₹" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">State</label>
                  <select value={stamptduty.state} onChange={e => setStampduty(p => ({ ...p, state: e.target.value }))} className="input-dark text-sm">
                    {Object.keys(stampRates).map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-4 p-4 glass-light rounded-xl space-y-2">
                <div className="flex justify-between text-sm"><span className="text-gray-400">Stamp Duty ({stampRates[stamptduty.state]}%)</span><span className="text-white font-bold">{formatINR(stampDuty)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-400">Registration (1%)</span><span className="text-white font-bold">{formatINR(regCharge)}</span></div>
                <div className="flex justify-between text-sm border-t border-white/5 pt-2"><span className="text-gray-300 font-semibold">Total Charges</span><span className="text-amber-400 font-bold">{formatINR(stampDuty + regCharge)}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalculatorsPage;
