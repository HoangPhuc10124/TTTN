import React, { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, Image as ImageIcon, X, Check, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
}

const PRESET_BOOT_IMAGES = [
  { name: 'Nike Mercurial Red', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80' },
  { name: 'Adidas Predator Black/Gold', url: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800&auto=format&fit=crop&q=80' },
  { name: 'Kamito / Mizuno White', url: 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=800&auto=format&fit=crop&q=80' },
  { name: 'Puma Future Blue', url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80' },
  { name: 'Football Pitch Action', url: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&auto=format&fit=crop&q=80' },
];

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  label = 'Hình Ảnh Sản Phẩm',
  className = '',
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'upload' | 'url' | 'presets'>('upload');
  const [customUrl, setCustomUrl] = useState(value || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setCustomUrl(value || '');
  }, [value]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn file định dạng hình ảnh (PNG, JPG, WEBP)');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      // First try backend upload endpoint
      try {
        const uploadedUrl = await api.uploadImage(file);
        onChange(uploadedUrl);
        setCustomUrl(uploadedUrl);
      } catch (uploadErr) {
        // Fallback: Read as base64 Data URL so it is stored directly in JSON/SQL db
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            onChange(reader.result);
            setCustomUrl(reader.result);
          }
        };
        reader.readAsDataURL(file);
      }
    } catch (err: any) {
      console.error('Lỗi upload ảnh:', err);
      setError(err.message || 'Chưa thể tải ảnh lên');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleApplyUrl = () => {
    if (!customUrl.trim()) return;
    const cleanUrl = customUrl.trim();
    onChange(cleanUrl);
    setCustomUrl(cleanUrl);
  };

  return (
    <div className={`space-y-2.5 ${className}`}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-slate-200">{label}</label>
          <div className="flex items-center gap-1.5 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => setMode('upload')}
              className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                mode === 'upload' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Tải File
            </button>
            <button
              type="button"
              onClick={() => setMode('url')}
              className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                mode === 'url' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Dán URL
            </button>
            <button
              type="button"
              onClick={() => setMode('presets')}
              className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                mode === 'presets' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Ảnh Mẫu
            </button>
          </div>
        </div>
      )}

      {/* Image Preview & Current Value */}
      {value && (
        <div className="relative group rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 p-2 flex items-center gap-4">
          <img
            src={value}
            alt="Preview"
            className="w-16 h-16 object-cover rounded-xl bg-slate-900 border border-slate-800 shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400';
            }}
          />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold text-emerald-400 uppercase truncate">Ảnh hiện tại</p>
            <p className="text-[10px] text-slate-400 truncate font-mono">{value}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onChange('');
              setCustomUrl('');
            }}
            className="p-1.5 bg-rose-500/20 hover:bg-rose-500/40 text-rose-400 rounded-lg text-xs"
            title="Xóa ảnh"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Upload File Mode */}
      {mode === 'upload' && (
        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-800 hover:border-emerald-500/60 bg-slate-950/60 rounded-2xl p-4 text-center cursor-pointer transition-all hover:bg-slate-900/60 group"
          >
            {uploading ? (
              <div className="flex flex-col items-center justify-center py-2 space-y-2 text-emerald-400">
                <Loader2 size={24} className="animate-spin" />
                <span className="text-xs font-bold">Đang tải hình ảnh lên hệ thống...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-2 space-y-2">
                <div className="w-10 h-10 rounded-xl bg-slate-900 group-hover:bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-slate-800 transition-colors">
                  <Upload size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                    Bấm để chọn file ảnh từ máy tính
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Hỗ trợ PNG, JPG, WEBP, GIF (Tối đa 10MB)</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Direct URL Mode */}
      {mode === 'url' && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Dán đường dẫn ảnh (https://...)"
              value={customUrl}
              onChange={(e) => {
                const val = e.target.value;
                setCustomUrl(val);
                onChange(val);
              }}
              className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-emerald-500 font-mono"
            />
            <LinkIcon size={14} className="absolute left-2.5 top-2.5 text-slate-500" />
          </div>
          <button
            type="button"
            onClick={handleApplyUrl}
            className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1 shrink-0"
          >
            <Check size={14} /> Áp Dụng
          </button>
        </div>
      )}

      {/* Preset Presets Mode */}
      {mode === 'presets' && (
        <div className="grid grid-cols-5 gap-2 pt-1">
          {PRESET_BOOT_IMAGES.map((preset, idx) => (
            <button
              type="button"
              key={idx}
              onClick={() => {
                onChange(preset.url);
                setCustomUrl(preset.url);
              }}
              className={`relative rounded-xl overflow-hidden border-2 transition-all ${
                value === preset.url ? 'border-emerald-500 scale-105' : 'border-slate-800 hover:border-slate-600'
              }`}
              title={preset.name}
            >
              <img src={preset.url} alt={preset.name} className="w-full h-12 object-cover bg-slate-900" />
            </button>
          ))}
        </div>
      )}

      {error && <p className="text-[11px] text-rose-400 font-semibold">{error}</p>}
    </div>
  );
};
