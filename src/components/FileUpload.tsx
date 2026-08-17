import React, { useState } from 'react';
import { Upload, FileText, Image as ImageIcon, X, Check, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface FileUploadProps {
  label: string;
  accept: string; // e.g., "image/*", "application/pdf"
  onUploadComplete: (fileUrl: string, fileName: string) => void;
  currentUrl?: string;
  currentFileName?: string;
  disabled?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  label,
  accept,
  onUploadComplete,
  currentUrl,
  currentFileName,
  disabled = false,
}) => {
  const { token } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(currentUrl);
  const [fileName, setFileName] = useState<string | undefined>(currentFileName);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;

        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type,
            fileData: base64Data,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Upload failed');
        }

        setPreviewUrl(data.fileUrl);
        setFileName(data.fileName);
        onUploadComplete(data.fileUrl, data.fileName);
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      setError(err.message || 'File upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setPreviewUrl(undefined);
    setFileName(undefined);
    onUploadComplete('', '');
  };

  const isPdf = accept.includes('pdf') || fileName?.endsWith('.pdf');

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</label>

      {previewUrl ? (
        <div className="flex items-center justify-between p-3.5 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl">
          <div className="flex items-center gap-3 overflow-hidden">
            {isPdf ? (
              <FileText className="w-8 h-8 text-rose-500 shrink-0" />
            ) : (
              <img
                src={previewUrl}
                alt="Preview"
                className="w-12 h-12 object-cover rounded-lg border border-slate-300 dark:border-slate-700 shrink-0"
              />
            )}
            <div className="truncate">
              <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">{fileName || 'Uploaded File'}</div>
              <div className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Uploaded & Verified
              </div>
            </div>
          </div>

          {!disabled && (
            <button
              type="button"
              onClick={handleRemove}
              className="p-1.5 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200 dark:hover:bg-slate-700/50 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      ) : (
        <label className={`flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-900/40 transition-all group ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-red-500/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900/80'
        }`}>
          <input
            type="file"
            accept={accept}
            onChange={handleFileSelect}
            disabled={disabled || isUploading}
            className="hidden"
          />

          {isUploading ? (
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-xs font-medium">Uploading document...</span>
            </div>
          ) : (
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                {accept.includes('pdf') ? <FileText className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
              </div>
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Click to upload or drag & drop file
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Supports {accept.includes('pdf') ? 'PDF Documents (max 20MB)' : 'PNG, JPG, WEBP Images'}
              </div>
            </div>
          )}
        </label>
      )}

      {error && <p className="text-xs text-rose-500">{error}</p>}
    </div>
  );
};
