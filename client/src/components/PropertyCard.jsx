import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Bed, Bath, Maximize2, Heart, Star, Verified, Zap, Share2 } from 'lucide-react';
import ShareModal from './ShareModal';

const formatPrice = (price) => {
  if (!price) return 'Price on Request';
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
  return `₹${price.toLocaleString('en-IN')}`;
};

const PropertyCard = ({ property, onShortlist, isShortlisted }) => {
  const [isShareOpen, setIsShareOpen] = React.useState(false);
  const thumbImg = property?.images?.[0]?.url || `https://placehold.co/400x260/111827/374151?text=${encodeURIComponent(property?.title || 'Property')}`;

  return (
    <div className="property-card group relative">
      {/* Premium Badge */}
      {property?.isPremium && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-amber-500/90 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
          <Zap size={11} /> FEATURED
        </div>
      )}
      {property?.isOwnerListed && (
        <div className="absolute top-3 left-3 z-10 badge badge-green text-xs">Owner</div>
      )}

      {/* Shortlist */}
      <button
        className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full glass flex items-center justify-center hover:scale-110 shadow-lg transition-transform"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); onShortlist?.(property._id); }}
        title="Save Property"
      >
        <Heart size={16} className={isShortlisted ? 'fill-red-400 text-red-400' : 'text-white'} />
      </button>

      {/* Share */}
      <button
        className="absolute top-13 right-3 z-10 w-8 h-8 rounded-full glass flex items-center justify-center hover:scale-110 shadow-lg transition-transform text-white hover:text-blue-400"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsShareOpen(true); }}
        title="Share Property"
      >
        <Share2 size={15} />
      </button>

      {/* Share Modal Portal */}
      <ShareModal 
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        property={property}
      />

      {/* Image */}
      <Link to={`/property/${property._id}`}>
        <div className="relative overflow-hidden h-52">
          <img
            src={thumbImg}
            alt={property?.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => { e.target.src = `https://placehold.co/400x260/111827/374151?text=Property`; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent" />
          <div className="absolute bottom-2 left-3 flex gap-1.5">
            <span className="badge badge-blue capitalize">{property?.listingType}</span>
            <span className="badge bg-black/40 text-gray-200 border-0 capitalize">{property?.type}</span>
          </div>

        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="text-lg font-bold text-white">{formatPrice(property?.price)}</p>
            {property?.isVerified && (
              <span className="badge badge-green text-xs flex items-center gap-1">
                <Verified size={10} /> Verified
              </span>
            )}
          </div>
          <h3 className="text-sm font-semibold text-gray-100 mb-1 line-clamp-1">{property?.title}</h3>
          <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
            <MapPin size={12} className="text-blue-400 flex-shrink-0" />
            <span className="line-clamp-1">{property?.address?.locality}, {property?.address?.city}</span>
          </div>

          {/* Features */}
          <div className="flex items-center gap-4 text-xs text-gray-400 border-t border-white/5 pt-3">
            {property?.bedrooms > 0 && (
              <span className="flex items-center gap-1"><Bed size={13} className="text-blue-400" /> {property.bedrooms} BHK</span>
            )}
            {property?.bathrooms > 0 && (
              <span className="flex items-center gap-1"><Bath size={13} className="text-blue-400" /> {property.bathrooms}</span>
            )}
            {property?.area && (
              <span className="flex items-center gap-1"><Maximize2 size={13} className="text-blue-400" /> {property.area} sqft</span>
            )}
            <span className="ml-auto capitalize text-gray-500">{property?.furnishing?.replace('-', ' ')}</span>
          </div>

          {/* Owner */}
          {property?.owner && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/5">
              <div className="w-7 h-7 rounded-full gradient-blue flex items-center justify-center text-white text-xs font-bold">
                {property.owner.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-medium text-gray-200">{property.owner.name}</p>
                <p className="text-xs text-gray-500 capitalize">{property.owner.role}</p>
              </div>
            </div>
          )}
        </div>
      </Link>
    </div>
  );
};

export default PropertyCard;
