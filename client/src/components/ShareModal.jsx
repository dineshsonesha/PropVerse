import React from 'react';
import { X, Copy, CheckCircle2, MessageCircle, Twitter, Facebook } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Swal from 'sweetalert2';

const ShareModal = ({ isOpen, onClose, property }) => {
  if (!isOpen || !property) return null;

  const url = `${window.location.origin}/property/${property._id}`;
  const title = property.title || 'Check out this property';
  const shareText = `Check out this property on PropVerse: ${title}`;

  // Pre-built URLs
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + url)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Link Copied!',
      showConfirmButton: false,
      timer: 1500,
      background: '#111827',
      color: '#F9FAFB'
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm glass border border-white/10 rounded-2xl p-6 shadow-2xl origin-bottom overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white tracking-tight">Share Property</h3>
              <button 
                onClick={(e) => { e.stopPropagation(); onClose(); }} 
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Grid options */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              {/* WhatsApp */}
              <a 
                href={whatsappUrl} 
                target="_blank" 
                rel="noreferrer"
                className="flex flex-col items-center gap-2 group"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-12 h-12 rounded-full bg-[#25D366]/10 border border-[#25D366]/30 flex items-center justify-center text-[#25D366] group-hover:bg-[#25D366] group-hover:text-white transition-all duration-300">
                  <MessageCircle size={22} />
                </div>
                <span className="text-xs font-medium text-gray-400 group-hover:text-gray-200">WhatsApp</span>
              </a>

              {/* Twitter/X */}
              <a 
                href={twitterUrl} 
                target="_blank" 
                rel="noreferrer"
                className="flex flex-col items-center gap-2 group"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-12 h-12 rounded-full bg-blue-400/10 border border-blue-400/30 flex items-center justify-center text-blue-400 group-hover:bg-blue-400 group-hover:text-white transition-all duration-300">
                  <Twitter size={22} fill="currentColor" />
                </div>
                <span className="text-xs font-medium text-gray-400 group-hover:text-gray-200">X</span>
              </a>

              {/* Facebook */}
              <a 
                href={facebookUrl} 
                target="_blank" 
                rel="noreferrer"
                className="flex flex-col items-center gap-2 group"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-12 h-12 rounded-full bg-blue-600/10 border border-blue-600/30 flex items-center justify-center text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                  <Facebook size={22} fill="currentColor"/>
                </div>
                <span className="text-xs font-medium text-gray-400 group-hover:text-gray-200">Facebook</span>
              </a>

              {/* Copy */}
              <button 
                onClick={(e) => { e.stopPropagation(); handleCopy(); }}
                className="flex flex-col items-center gap-2 group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full bg-gray-600/20 border border-gray-600/40 flex items-center justify-center text-gray-300 group-hover:bg-gray-600 group-hover:text-white transition-all duration-300">
                  <Copy size={20} />
                </div>
                <span className="text-xs font-medium text-gray-400 group-hover:text-gray-200">Copy</span>
              </button>
            </div>
            
            <div className="text-xs text-center text-gray-500 bg-white/5 p-3 rounded-xl border border-white/5">
              Instantly send this listing to buyers or clients.
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ShareModal;
