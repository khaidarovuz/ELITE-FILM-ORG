import React, { useState, useRef } from 'react';
import { Upload, X, RefreshCw, CheckCircle, Loader2 } from 'lucide-react';

interface ImageUploaderProps {
  currentPosterUrl: string;
  onUploadSuccess: (url: string) => void;
  onRemove: () => void;
  onError: (error: string) => void;
}

// Compress image to optimized base64 for reliable Firestore storage
async function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDim = 800; // max width or height

        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Rasm yuklashda xatolik'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Faylni o‘qishda xatolik'));
    reader.readAsDataURL(file);
  });
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  currentPosterUrl,
  onUploadSuccess,
  onRemove,
  onError,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      onError('Faqat JPG, PNG yoki WEBP formatdagi rasmlar qabul qilinadi.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      onError('Rasm hajmi 15MB dan oshmasligi kerak.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(40);

    try {
      setUploadProgress(75);
      const optimizedUrl = await compressImage(file);
      setUploadProgress(100);
      onUploadSuccess(optimizedUrl);
    } catch (err: any) {
      onError(err.message || 'Rasmni yuklashda xatolik yuz berdi.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full space-y-2">
      <label className="block text-xs font-black text-white uppercase tracking-widest">
        Film Posteri (Google Firebase) <span className="text-rose-400">*</span>
      </label>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/jpg"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {currentPosterUrl ? (
        /* Preview State */
        <div className="relative flex items-center gap-4 p-4 rounded-2xl bg-[#0e0e0e] border border-[#222] shadow-inner">
          <div className="relative w-24 sm:w-28 aspect-[4/5] rounded-xl overflow-hidden bg-[#161616] border border-[#333] shrink-0 shadow-md">
            <img
              src={currentPosterUrl}
              alt="Poster preview"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-black tracking-wider uppercase">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>Poster saqlandi</span>
            </div>
            <p className="text-[10px] text-[#666] font-mono break-all line-clamp-2">
              {currentPosterUrl.startsWith('data:') ? 'Siqilgan yuqori sifatli rasm (Firestore)' : currentPosterUrl}
            </p>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-[#222] hover:bg-[#333] text-white transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Almashtirish</span>
              </button>
              <button
                type="button"
                onClick={onRemove}
                disabled={isUploading}
                className="px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-rose-950/40 hover:bg-rose-950/80 border border-rose-900/50 text-rose-300 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>O‘chirish</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Dropzone Upload Box */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-3 ${
            isDragging
              ? 'border-white bg-white/10'
              : 'border-[#222] hover:border-[#444] bg-[#0c0c0c] hover:bg-[#111]'
          }`}
        >
          {isUploading ? (
            <div className="space-y-3 py-4 flex flex-col items-center">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
              <div className="space-y-1">
                <p className="text-xs font-black text-white uppercase tracking-widest">Firestore'ga yuklanmoqda...</p>
                <div className="w-48 h-1.5 bg-[#222] rounded-full overflow-hidden mx-auto">
                  <div
                    className="h-full bg-white transition-all duration-300 rounded-full"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-[#161616] border border-[#262626] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                <Upload className="w-5 h-5 stroke-[2.5]" />
              </div>

              <div className="space-y-1">
                <p className="text-xs font-black text-white uppercase tracking-wider">
                  Poster rasmini tanlang yoki bu yerga tortib keling
                </p>
                <p className="text-[10px] font-bold text-[#666] uppercase tracking-widest">
                  JPG, PNG, WEBP (Avtomatik optimizatsiya qilinadi)
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161616] border border-[#262626] text-[9px] font-bold tracking-widest text-[#888] uppercase">
                <span>Google Firebase Firestore Storage</span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
