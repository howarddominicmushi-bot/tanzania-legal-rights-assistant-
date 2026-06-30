import React, { useState, useEffect } from 'react';
import { Book, FileText, ChevronRight, X, Sparkles, AlertCircle, Quote } from 'lucide-react';

interface Citation {
  text: string;
  source: string;
  page: number;
}

interface CitationDrawerProps {
  citations: Citation[];
  onClose?: () => void;
}

export default function CitationDrawer({ citations, onClose }: CitationDrawerProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(citations.length > 0 ? 0 : null);

  // citations changes every time a different chat message is selected -- without this,
  // selectedIdx would stay stuck at whatever index was picked for a previous message,
  // which can point past the end of a shorter citations array and show a blank panel.
  useEffect(() => {
    setSelectedIdx(citations.length > 0 ? 0 : null);
  }, [citations]);

  if (citations.length === 0) {
    return (
      <div className="bg-[#F4F1E9] border-2 border-[#1A1A1A] rounded-2xl p-6 shadow-[6px_6px_0_rgba(26,26,26,1)] flex flex-col h-full justify-center items-center text-center">
        <AlertCircle className="w-8 h-8 text-gray-400 mb-2.5 animate-pulse" />
        <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wider font-sans">No Retrieved Chunks</h4>
        <p className="text-xs text-gray-500 max-w-[200px] mt-1 font-sans">
          Grounding citations will appear here once you send a legal query.
        </p>
      </div>
    );
  }

  const selectedCitation = selectedIdx !== null ? citations[selectedIdx] : null;

  return (
    <div className="bg-[#F4F1E9] border-2 border-[#1A1A1A] rounded-2xl p-6 shadow-[6px_6px_0_rgba(26,26,26,1)] flex flex-col h-full relative">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E0DBCF] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-white border border-[#E0DBCF] rounded-xl text-[#008C45]">
            <Book className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold font-serif text-[#1A1A1A]">Citations & Grounding</h3>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-sans font-semibold">Retrieved Tanzanian Law Sources</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-1.5 text-[#1A1A1A] hover:bg-[#FAF8F5] border border-transparent hover:border-[#E0DBCF] rounded-lg">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-5 mt-5 flex-1 min-h-0">
        {/* Source List */}
        <div className="md:col-span-2 space-y-2 overflow-y-auto pr-1 max-h-[160px] md:max-h-[380px] scrollbar-thin">
          <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-gray-400 block mb-1">
            Retrieved Passages ({citations.length})
          </span>
          {citations.map((cit, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIdx(idx)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 group relative overflow-hidden ${
                selectedIdx === idx
                  ? 'bg-white border-2 border-[#008C45] text-[#1A1A1A] font-bold shadow-sm'
                  : 'bg-white border-[#E0DBCF] text-[#1A1A1A] hover:bg-[#FAF8F5] hover:border-gray-400'
              }`}
            >
              <div className={`p-1.5 rounded-lg border shrink-0 ${
                selectedIdx === idx 
                  ? 'bg-[#008C45]/10 text-[#008C45] border-[#008C45]/20' 
                  : 'bg-[#F4F1E9] text-gray-600 border-[#E0DBCF]'
              }`}>
                <FileText className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <h5 className="text-xs font-bold truncate pr-4 text-[#1A1A1A] group-hover:text-[#008C45] transition-colors font-sans">
                  {cit.source}
                </h5>
                <span className="text-[10px] font-sans text-gray-500 block mt-1">
                  Page {cit.page}
                </span>
              </div>
              <ChevronRight className={`w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-all absolute right-3.5 top-1/2 -translate-y-1/2 shrink-0 ${
                selectedIdx === idx ? 'translate-x-1 text-[#008C45]' : ''
              }`} />
            </button>
          ))}
        </div>

        {/* Selected Citation Content (The Simulated PDF Page) */}
        <div className="md:col-span-3 flex flex-col min-h-[220px] md:min-h-0 bg-[#F9F7F2] border-2 border-[#1A1A1A] rounded-2xl relative shadow-md overflow-hidden">
          {selectedCitation ? (
            <div className="flex flex-col h-full">
              {/* Paper Top bar */}
              <div className="flex items-center justify-between px-4.5 py-3 border-b border-[#E0DBCF] bg-white font-sans text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#008C45]" />
                  <span className="text-xs font-bold text-gray-700 truncate max-w-[200px]">
                    {selectedCitation.source}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-black bg-[#EFA00B] border border-[#1A1A1A] px-2.5 py-0.5 rounded shadow-sm">
                  P. {selectedCitation.page}
                </span>
              </div>

              {/* Text content area */}
              <div className="p-5.5 overflow-y-auto flex-1 leading-relaxed text-[#1A1A1A] font-serif text-sm bg-[#F9F7F2] text-justify relative">
                <div className="absolute top-4 left-4 text-[#E0DBCF]/30 pointer-events-none">
                  <Quote className="w-10 h-10" />
                </div>
                <p className="relative z-10 first-letter:text-3xl first-letter:font-bold first-letter:mr-2 first-letter:float-left first-letter:text-[#008C45]">
                  {selectedCitation.text}
                </p>
              </div>

              {/* Footer citation stamp */}
              <div className="px-5 py-3 border-t border-[#E0DBCF] bg-white flex justify-between items-center text-[10px] font-sans text-gray-500">
                <span>RAG Grounding Verified Passage</span>
                <span className="text-[#008C45] font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#EFA00B]" /> Factual Claim Ground
                </span>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center p-6 text-center text-gray-400 bg-white">
              <FileText className="w-8 h-8 text-gray-300 mb-2" />
              <p className="text-xs font-sans">Select a citation chunk to review its full source text context.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
