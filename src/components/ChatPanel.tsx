import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, Bot, User, Globe, AlertCircle, FileText, CheckCircle2, 
  HelpCircle, RotateCcw, ShieldAlert, Sparkles, Languages, Info
} from 'lucide-react';
import { ChatMessage, GroundingChunk } from '../types';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, language: 'auto' | 'english' | 'swahili', useWebSearch: boolean) => Promise<void>;
  onClearChat: () => void;
  isGenerating: boolean;
  onSelectCitationMessage: (msg: ChatMessage) => void;
}

const SUGGESTED_QUERIES = [
  {
    label: "👮 Arrest Rights",
    text: "What are my rights during a police stop or arrest in Tanzania?"
  },
  {
    label: "👧 Child Marriage Age",
    text: "Is child marriage legal in Tanzania? State the minimum age and court ruling precedents."
  },
  {
    label: "⚖️ Article 13 Equality",
    text: "What does the Tanzanian Constitution say about equality before the law under Article 13?"
  },
  {
    label: "🛠️ Child Labor Restrictions",
    text: "What are the rules regarding hazardous child labor and abuse in the Law of the Child Act?"
  }
];

export default function ChatPanel({ 
  messages, onSendMessage, onClearChat, isGenerating, onSelectCitationMessage 
}: ChatPanelProps) {
  const [inputValue, setInputValue] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<'auto' | 'english' | 'swahili'>('auto');
  const [useWebSearch, setUseWebSearch] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isGenerating) return;
    onSendMessage(inputValue.trim(), selectedLanguage, useWebSearch);
    setInputValue('');
  };

  const handleSuggestClick = (text: string) => {
    if (isGenerating) return;
    onSendMessage(text, selectedLanguage, useWebSearch);
  };

  return (
    <div className="bg-[#FAF8F5] border-2 border-[#1A1A1A] rounded-2xl flex flex-col h-full shadow-[6px_6px_0_rgba(26,26,26,1)] relative overflow-hidden text-[#1A1A1A]">
      {/* Top Banner / Controls */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#E0DBCF] bg-white/80 backdrop-blur-sm z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-br from-[#1EB53A] to-[#008C45] rounded-xl text-white shadow-sm shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1A1A1A] flex items-center gap-1.5 font-serif">
              Wakilishi AI
              <span className="text-[9px] font-sans font-bold uppercase tracking-widest bg-[#008C45]/10 text-[#008C45] px-2 py-0.5 rounded border border-[#008C45]/20">
                Hybrid Engine
              </span>
            </h3>
            <p className="text-[10px] text-gray-500 font-sans font-medium flex items-center gap-1 mt-0.5">
              <Languages className="w-3.5 h-3.5 text-gray-400" /> English & Swahili Translation
            </p>
          </div>
        </div>

        {/* Global Action Tools */}
        <div className="flex items-center gap-2.5">
          {/* Web Search Toggle */}
          <button
            onClick={() => setUseWebSearch(!useWebSearch)}
            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold font-sans flex items-center gap-1.5 transition-all ${
              useWebSearch 
                ? 'bg-[#008C45] text-white border-[#1A1A1A] shadow-[2px_2px_0_rgba(26,26,26,1)]' 
                : 'bg-white text-gray-600 border-[#E0DBCF] hover:border-gray-400'
            }`}
            title="Enable hybrid Google Search grounding for latest legal updates"
          >
            <Globe className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Web Search</span>
          </button>

          {/* Language Selector */}
          <div className="flex items-center bg-white border border-[#E0DBCF] rounded-xl p-0.5">
            {(['auto', 'english', 'swahili'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setSelectedLanguage(lang)}
                className={`px-2 py-1 rounded-lg text-[9px] font-bold font-sans transition-all uppercase ${
                  selectedLanguage === lang
                    ? 'bg-[#1A1A1A] text-white shadow-sm'
                    : 'text-gray-400 hover:text-gray-700'
                }`}
              >
                {lang === 'auto' ? 'Auto' : lang === 'english' ? 'EN' : 'SW'}
              </button>
            ))}
          </div>

          {/* Clear button */}
          <button
            onClick={onClearChat}
            className="p-1.5 text-gray-400 hover:text-black hover:bg-[#FAF8F5] border border-transparent hover:border-[#E0DBCF] rounded-xl transition-all"
            title="Start new conversation thread"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center text-center max-w-lg mx-auto py-10">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="p-4 bg-white rounded-3xl border border-[#E0DBCF] shadow-sm mb-4 text-[#008C45]"
            >
              <Sparkles className="w-8 h-8 text-[#EFA00B]" />
            </motion.div>
            <h4 className="text-lg font-bold text-[#1A1A1A] font-serif">Sheria Tanzania Legal Assistant</h4>
            <p className="text-xs text-gray-500 mt-2 max-w-sm leading-relaxed font-sans">
              Ground your queries in preset constitutional acts, civil, and marital laws of Tanzania, or toggle **Web Search** to find recent judicial updates.
            </p>

            {/* Quick Suggestions Grid */}
            <div className="mt-8 w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SUGGESTED_QUERIES.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestClick(q.text)}
                  className="p-3.5 text-left text-xs bg-white hover:bg-[#FAF8F5] border border-[#E0DBCF] hover:border-[#1A1A1A] rounded-xl transition-all font-bold text-[#1A1A1A] leading-normal flex items-start gap-2.5 group"
                >
                  <span className="group-hover:scale-110 transition-transform shrink-0">{q.label.split(' ')[0]}</span>
                  <span className="flex-1 truncate font-sans">{q.text}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {/* Assistant Avatar */}
                  {msg.role === 'assistant' && (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1EB53A] to-[#1A1A1A] flex items-center justify-center text-white shrink-0 shadow-lg">
                      <span className="text-lg">⚖️</span>
                    </div>
                  )}

                  {/* Message Bubble Container */}
                  <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    {/* Role Indicator / Language Label */}
                    <div className="flex items-center gap-2 mb-1.5 text-[9px] font-sans font-bold uppercase tracking-wider text-gray-400">
                      <span>{msg.role === 'user' ? 'JS' : 'Wakilishi AI (Advocate)'}</span>
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    {/* Content Box */}
                    {msg.role === 'user' ? (
                      <div className="bg-white border border-[#E0DBCF] text-[#1A1A1A] p-4 rounded-2xl rounded-tl-none shadow-sm italic font-sans text-sm leading-relaxed">
                        <div className="space-y-3 whitespace-pre-line">
                          "{msg.content}"
                        </div>
                      </div>
                    ) : (
                      <div className="bg-[#2D2D2D] text-white p-6 rounded-3xl rounded-tl-none shadow-xl relative border border-[#1A1A1A] text-sm leading-relaxed text-justify">
                        {/* Status Label on top of Assistant Box */}
                        <div className="absolute -top-3 right-4 bg-[#EFA00B] text-black text-[9px] font-bold px-2.5 py-1 rounded shadow-md font-sans border border-black uppercase tracking-wider">
                          {msg.routingMode === 'HYBRID' ? 'HYBRID ENGINE ACTIVE' : msg.routingMode === 'WEB_FALLBACK' ? 'WEB SEARCH GROUNDED' : 'LOCAL LIBRARY VERIFIED'}
                        </div>

                        {/* Formatted response text */}
                        <div className="space-y-3 whitespace-pre-line font-sans opacity-95">
                          {msg.content}
                        </div>

                        {/* citations or search tags if assistant message */}
                        <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                          {/* Citation trigger links */}
                          {msg.citations.length > 0 && (
                            <button
                              onClick={() => onSelectCitationMessage(msg)}
                              className="text-[#EFA00B] font-bold font-sans hover:text-[#ffd668] flex items-center gap-1 bg-white/10 hover:bg-white/15 border border-white/10 px-2.5 py-1 rounded-lg transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              View {msg.citations.length} Citations
                            </button>
                          )}

                          {/* Grounding Source Web Links */}
                          {msg.groundingSources.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 items-center">
                              <span className="text-gray-400 font-sans text-[10px]">Sources:</span>
                              {msg.groundingSources.map((src, sIdx) => (
                                <a
                                  key={sIdx}
                                  href={src.uri}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#4ADE80] hover:text-[#22c55e] hover:underline max-w-[120px] truncate block bg-[#008C45]/30 border border-emerald-500/30 px-2 py-0.5 rounded font-sans text-[10px]"
                                  title={src.title}
                                >
                                  {src.title}
                                </a>
                              ))}
                            </div>
                          )}

                          {/* Audit score indicator */}
                          {msg.evaluation && (
                            <div className="text-[10px] font-sans text-gray-400 flex items-center gap-1.5 ml-auto">
                              <span>Audit score:</span>
                              <span className={`font-bold font-sans px-1.5 py-0.5 rounded ${
                                msg.evaluation.overallScore >= 90
                                  ? 'bg-[#008C45]/30 text-[#4ADE80]'
                                  : msg.evaluation.overallScore >= 70
                                  ? 'bg-[#EFA00B]/30 text-[#ffbe3b]'
                                  : 'bg-red-500/20 text-red-400'
                              }`}>
                                {msg.evaluation.overallScore}%
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* User Avatar */}
                  {msg.role === 'user' && (
                    <div className="w-10 h-10 rounded-full bg-[#D1D1C1] flex items-center justify-center font-bold text-white shrink-0 shadow-sm">
                      JS
                    </div>
                  )}
                </motion.div>
              ))}

              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-4 justify-start"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1EB53A] to-[#1A1A1A] flex items-center justify-center text-white shrink-0 shadow-lg">
                    <span className="text-lg animate-bounce">⚖️</span>
                  </div>
                  <div className="flex flex-col max-w-[80%]">
                    <div className="flex items-center gap-2 mb-1.5 text-[9px] font-sans font-bold uppercase tracking-wider text-gray-400">
                      <span>Wakilishi AI (AI Advocate)</span>
                    </div>
                    <div className="bg-[#2D2D2D] text-white rounded-3xl rounded-tl-none px-5 py-4 flex items-center gap-3 border border-black shadow-md">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-[#008C45] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-[#EFA00B] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                      <span className="text-xs font-sans text-gray-300 animate-pulse">Analyzing Tanzanian acts & verifying RAG context...</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Form Footer */}
      <div className="p-5 border-t border-[#E0DBCF] bg-white">
        <form onSubmit={handleSubmit} className="flex gap-3 relative">
          <div className="flex-1 h-16 bg-white border-2 border-[#1A1A1A] rounded-full flex items-center px-6 gap-4 shadow-[6px_6px_0_rgba(26,26,26,1)] transition-all focus-within:shadow-[4px_4px_0_rgba(26,26,26,1)] focus-within:translate-x-0.5 focus-within:translate-y-0.5">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                selectedLanguage === 'swahili'
                  ? "Uliza chochote kuhusu sheria za Tanzania..."
                  : selectedLanguage === 'english'
                  ? "Explain the requirements for registering an NGO..."
                  : "Ask about Tanzanian legal rights in Swahili or English..."
              }
              disabled={isGenerating}
              className="flex-1 bg-transparent outline-none font-sans text-sm text-[#1A1A1A] placeholder:text-gray-400"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isGenerating}
              className="w-10 h-10 bg-[#1A1A1A] text-white rounded-full flex items-center justify-center font-bold text-lg hover:scale-105 transition-transform disabled:bg-gray-150 disabled:text-gray-400 disabled:scale-100"
            >
              →
            </button>
          </div>
        </form>

        <div className="mt-3 flex items-center justify-between text-[10px] font-sans text-gray-500 px-1 font-medium">
          <span className="flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-gray-400" /> Grounded in Tanzanian Acts Cap 56 & Civil codes.
          </span>
          {useWebSearch && (
            <span className="text-[#008C45] font-bold flex items-center gap-1">
              <Globe className="w-3.5 h-3.5" /> High Court Records grounded
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
