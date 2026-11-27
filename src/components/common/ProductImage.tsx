import { useEffect, useState } from 'react';
import { Camera, Shield } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  category?: string;
  className?: string;
  compact?: boolean;
}

export function ProductImage({
  src,
  alt,
  category,
  className = '',
  compact = false,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    const isPerimeter = category === 'Concertinas';
    if (compact) {
      return (
        <div
          className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 text-center ${className}`}
        >
          {isPerimeter ? <Shield className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100 text-slate-500 p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-xl bg-white/90 border border-slate-200 flex items-center justify-center mb-2.5 text-[#0284C7]">
          {isPerimeter ? <Shield className="w-6 h-6" /> : <Camera className="w-6 h-6" />}
        </div>
        <span className="text-xs font-medium text-slate-600 line-clamp-2 max-w-[180px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
