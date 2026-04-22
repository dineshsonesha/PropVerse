import React from 'react';
import { Link } from 'react-router-dom';
import { Building, Mail, Phone, MapPin, Instagram, Twitter, Linkedin, Facebook, ArrowRight } from 'lucide-react';

const Footer = () => (
  <footer className="bg-[#060B14] border-t border-white/5 mt-32">
    <div className="max-w-[1400px] mx-auto px-6 md:px-12 xl:px-20 py-24">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16">
        {/* Brand */}
        <div>
          <Link to="/" className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg gradient-blue flex items-center justify-center">
              <Building size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold">
              <span className="gradient-text">Prop</span><span className="text-white">Verse</span>
            </span>
          </Link>
          <p className="text-gray-400 text-sm leading-relaxed mb-4">
            India's most trusted real estate platform. Find your dream home, invest smart, and grow your property business.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-white font-semibold mb-4">Discover</h3>
          <ul className="space-y-2.5">
            {[
              { to: '/properties?listingType=buy', label: 'Properties for Sale' },
              { to: '/properties?listingType=rent', label: 'Properties for Rent' },
              { to: '/projects', label: 'New Projects' },
              { to: '/properties?type=commercial', label: 'Commercial Properties' },
              { to: '/properties?type=plot', label: 'Plots & Land' },
              { to: '/calculators', label: 'EMI Calculator' },
            ].map(link => (
              <li key={link.to}>
                <Link to={link.to} className="text-gray-400 text-sm hover:text-blue-400 transition-colors flex items-center gap-1.5 group">
                  <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* For Users */}
        <div>
          <h3 className="text-white font-semibold mb-4">For Users</h3>
          <ul className="space-y-2.5">
            {[
              { to: '/post-property', label: 'Post Free Property' },
              { to: '/plans', label: 'Premium Plans' },
              { to: '/register?role=agent', label: 'Agent Registration' },
              { to: '/register?role=builder', label: 'Builder Registration' },
              { to: '/dashboard/buyer', label: 'Buyer Dashboard' },
              { to: '/dashboard/seller', label: 'Owner Dashboard' },
            ].map(link => (
              <li key={link.to}>
                <Link to={link.to} className="text-gray-400 text-sm hover:text-blue-400 transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-white font-semibold mb-4">Contact</h3>
          <div className="space-y-3">
            {[
              { icon: MapPin, text: 'Thane (West), Maharashtra, India 400601' },
              { icon: Phone, text: '+91 85300 59424' },
              { icon: Mail, text: 'jeettaware7@gmail.com' },
            ].map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-start gap-3 text-gray-400 text-sm">
                <Icon size={16} className="text-blue-400 mt-0.5 flex-shrink-0" />
                {text}
              </div>
            ))}
          </div>
          <div className="mt-5">
            <p className="text-xs text-gray-500 mb-2">Subscribe to property alerts</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Your email" className="input-dark text-xs py-2 flex-1" />
              <button className="btn-primary text-xs py-2 px-3">Go</button>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-center text-center">
        <p className="text-gray-500 text-sm">© 2026 PropVerse. All Rights Reserved. RERA compliant platform.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
