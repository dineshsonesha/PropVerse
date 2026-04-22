import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Home, Search, Building, MapPin, Calculator, Star,
  Menu, X, ChevronDown, Bell, Heart, User, LogOut,
  LayoutDashboard, PlusCircle, Zap
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [typeDropdown, setTypeDropdown] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    return `/dashboard/${user.role}`;
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/5">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 xl:px-20">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg gradient-blue flex items-center justify-center animate-pulse-glow">
              <Building size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold">
              <span className="gradient-text">Prop</span>
              <span className="text-white">Verse</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            {[
              { to: '/properties?listingType=buy', label: 'Buy' },
              { to: '/properties?listingType=rent', label: 'Rent' },
              { to: '/projects', label: 'New Projects' },
              { to: '/properties?type=commercial', label: 'Commercial' },
              { to: '/calculators', label: 'Calculators' },
            ].map((link) => (
              <Link key={link.to} to={link.to}
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-all">
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                {user?.role !== 'admin' && (
                  <Link to="/post-property"
                    className="hidden md:flex items-center gap-1.5 btn-gold text-sm py-1.5 px-3">
                    <PlusCircle size={16} /> Post Property
                  </Link>
                )}

                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 glass-light px-3 py-1.5 rounded-lg hover:bg-white/10 transition-all"
                  >
                    <div className="w-7 h-7 rounded-full overflow-hidden gradient-blue flex items-center justify-center text-white text-xs font-bold border border-white/10 shadow-sm">
                      {user?.profilePic ? (
                        <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        user?.name?.[0]?.toUpperCase() || 'U'
                      )}
                    </div>
                    <span className="text-sm font-medium text-gray-200 hidden md:block max-w-[100px] truncate">{user?.name}</span>
                    <ChevronDown size={14} className="text-gray-400" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 glass border border-white/10 rounded-xl shadow-2xl py-1 animate-fade-in">
                      <div className="px-4 py-3 border-b border-white/5">
                        <p className="text-sm font-semibold text-white">{user?.name}</p>
                        <p className="text-xs text-gray-400">{user?.email}</p>
                        <span className="badge badge-blue mt-1 capitalize">{user?.role}</span>
                      </div>
                      {[
                        { to: getDashboardPath(), icon: LayoutDashboard, label: 'Dashboard' },
                        { to: '/shortlist', icon: Heart, label: 'Shortlist' },
                        ...(user?.role !== 'admin' ? [{ to: '/plans', icon: Zap, label: 'Premium Plans' }] : []),
                      ].map((item) => (
                        <Link key={item.to} to={item.to}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                          <item.icon size={16} /> {item.label}
                        </Link>
                      ))}
                      <button onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors w-full text-left">
                        <LogOut size={16} /> Log Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-secondary text-sm py-1.5 px-4">Sign In</Link>
                <Link to="/register" className="btn-primary text-sm py-1.5 px-4">Register</Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg hover:bg-white/10 text-gray-300">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden py-3 border-t border-white/5 animate-fade-in">
            {[
              { to: '/properties?listingType=buy', label: 'Buy' },
              { to: '/properties?listingType=rent', label: 'Rent' },
              { to: '/projects', label: 'New Projects' },
              { to: '/properties?type=commercial', label: 'Commercial' },
              { to: '/calculators', label: 'Calculators' },
              { to: '/post-property', label: '+ Post Property' },
            ].map((link) => (
              <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)}
                className="block px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg">
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
