import React, { useState, useRef } from 'react';
import { Upload, FileText, Trash2, Library, CheckCircle2, AlertCircle, Loader2, Sparkles, BookOpen, Clock } from 'lucide-react';
import { UploadedDocument } from '../types';

interface DocumentManagerProps {
  documents: UploadedDocument[];
  onUpload: (name: string, base64: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function DocumentManager({ documents, onUpload, onDelete }: DocumentManagerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Read file and convert to Base64 to send to server
  const processFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf') && !file.name.toLowerCase().endsWith('.txt')) {
      setUploadError('Only PDF and TXT legal documents are supported.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        try {
          const base64String = (reader.result as string).split(',')[1];
          await onUpload(file.name, base64String);
        } catch (uploadErr: any) {
          // This catch is required: onUpload() runs inside this async callback,
          // outside the outer try/catch's call stack -- without catching it here,
          // a failed upload left the UI stuck on "Parsing..." forever with no error shown.
          setUploadError(uploadErr.message || 'Failed to upload document.');
        } finally {
          setIsUploading(false);
        }
      };
      reader.onerror = (err) => {
        setUploadError('Failed to read file contents.');
        setIsUploading(false);
      };
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload document.');
      setIsUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      await processFile(file);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      await processFile(file);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="bg-[#F4F1E9] border-2 border-[#1A1A1A] rounded-2xl p-6 shadow-[6px_6px_0_rgba(26,26,26,1)] flex flex-col h-full relative">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E0DBCF] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-white border border-[#E0DBCF] rounded-xl text-[#008C45]">
            <Library className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold font-serif text-[#1A1A1A] flex items-center gap-1.5">
              Knowledge Base
            </h3>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-sans font-semibold">Tanzanian Acts & Precedents</p>
          </div>
        </div>
        <span className="text-[10px] font-sans font-bold bg-white text-[#1A1A1A] px-3 py-1 rounded-full border border-[#E0DBCF]">
          {documents.length} Source{documents.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`mt-4 border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center relative group overflow-hidden ${
          isDragging
            ? 'border-[#008C45] bg-[#008C45]/5'
            : 'border-[#E0DBCF] hover:border-[#1A1A1A] bg-white/70 hover:bg-white'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          className="hidden"
          accept=".pdf,.txt"
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2.5 py-3">
            <Loader2 className="w-8 h-8 text-[#008C45] animate-spin" />
            <div className="text-xs font-bold text-[#008C45] uppercase tracking-wider font-sans">
              Parsing & Chunking Legal Text...
            </div>
            <p className="text-[10px] text-gray-500 max-w-[200px] leading-relaxed">
              Splitting sections page-by-page at logical sentence boundaries
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center py-2">
            <div className="p-3 bg-[#F4F1E9] rounded-xl mb-3 text-[#1A1A1A] border border-[#E0DBCF] group-hover:scale-110 transition-transform">
              <Upload className="w-5 h-5 text-[#008C45]" />
            </div>
            <span className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wider font-sans">
              Upload Custom legal Act
            </span>
            <span className="text-[10px] text-gray-500 mt-1 font-sans">
              Drag & drop PDFs or text (max 21 files)
            </span>
          </div>
        )}
      </div>

      {uploadError && (
        <div className="mt-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl p-3 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Ingested Documents List */}
      <div className="mt-5 flex-1 overflow-y-auto pr-1 space-y-3 max-h-[280px] md:max-h-none scrollbar-thin">
        <h4 className="text-[10px] font-sans font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#EFA00B]" /> Grounded Index ({documents.length} acts loaded)
        </h4>

        {documents.map((doc) => {
          const isPreset = doc.id.startsWith('preset-');
          return (
            <div
              key={doc.id}
              className="group/item flex items-center justify-between bg-white hover:bg-[#FAF8F5] border border-[#E0DBCF] rounded-xl p-3.5 transition-all hover:border-[#1A1A1A]"
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className={`p-2.5 rounded-lg border ${
                  isPreset 
                    ? 'bg-[#008C45]/10 text-[#008C45] border-[#008C45]/20' 
                    : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                }`}>
                  {isPreset ? <BookOpen className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <h5 className="text-xs font-bold text-[#1A1A1A] truncate pr-2 group-hover/item:text-[#008C45] transition-colors font-sans">
                    {doc.name}
                  </h5>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-[10px] text-gray-400 font-sans">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTime(doc.uploadedAt)}
                    </span>
                    <span>•</span>
                    <span>{formatSize(doc.size)}</span>
                    <span>•</span>
                    <span className="text-[#008C45] font-bold">{doc.chunkCount} passages</span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                {isPreset ? (
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#008C45] bg-[#008C45]/10 border border-[#008C45]/20 px-2 py-0.5 rounded-md font-sans">
                    Preset Act
                  </span>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(doc.id);
                    }}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-lg transition-all"
                    title="Remove document from index"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
