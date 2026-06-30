import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scale, ShieldCheck, AlertTriangle, Library, BookOpen, 
  HelpCircle, Sparkles, CheckCircle2, ChevronRight, FileText
} from 'lucide-react';
import DocumentManager from './components/DocumentManager';
import ChatPanel from './components/ChatPanel';
import MetricsPanel from './components/MetricsPanel';
import CitationDrawer from './components/CitationDrawer';
import { ChatMessage, UploadedDocument, MessageEvaluation, SystemStatus } from './types';

export default function App() {
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedCitationMessage, setSelectedCitationMessage] = useState<ChatMessage | null>(null);
  
  // Evaluation States (Synced with current / last received response)
  const [currentEvaluation, setCurrentEvaluation] = useState<MessageEvaluation | undefined>(undefined);
  const [retrievalConfidence, setRetrievalConfidence] = useState<number>(0);
  const [routingMode, setRoutingMode] = useState<'LOCAL_LIBRARY' | 'WEB_FALLBACK' | 'HYBRID'>('LOCAL_LIBRARY');

  // System status
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    totalDocuments: 0,
    totalChunks: 0,
    geminiModel: 'gemini-3.5-flash',
    apiKeyStatus: 'active'
  });

  // Fetch initial documents and status
  const fetchStatusAndDocs = async () => {
    try {
      const [statusRes, docsRes] = await Promise.all([
        fetch('/api/status'),
        fetch('/api/documents')
      ]);
      
      if (statusRes.ok) {
        const statusData = await statusRes.json();
        setSystemStatus(statusData);
      }
      
      if (docsRes.ok) {
        const docsData = await docsRes.json();
        setDocuments(docsData);
      }
    } catch (err) {
      console.error("Failed to sync data with Express backend:", err);
    }
  };

  useEffect(() => {
    fetchStatusAndDocs();
  }, []);

  // Handle message sending to API
  const handleSendMessage = async (
    text: string, 
    language: 'auto' | 'english' | 'swahili', 
    useWebSearch: boolean
  ) => {
    if (isGenerating) return;
    
    setIsGenerating(true);
    const userMessageId = 'msg-user-' + Date.now();
    const timestampString = new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    
    const newUserMsg: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content: text,
      timestamp: timestampString,
      language: language,
      routingMode: 'LOCAL_LIBRARY',
      retrievalConfidence: 0,
      citations: [],
      groundingSources: []
    };

    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          chatHistory: updatedMessages.map(m => ({ role: m.role, content: m.content })),
          language: language,
          useWebSearch: useWebSearch
        })
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      
      const assistantMessageId = 'msg-assist-' + Date.now();
      const newAssistantMsg: ChatMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: data.answer,
        timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
        language: language,
        routingMode: data.routingMode,
        retrievalConfidence: data.retrievalConfidence,
        citations: data.citations || [],
        groundingSources: data.groundingSources || [],
        evaluation: data.evaluation
      };

      setMessages(prev => [...prev, newAssistantMsg]);
      
      // Update global metric displays with the latest values
      setCurrentEvaluation(data.evaluation);
      setRetrievalConfidence(data.retrievalConfidence);
      setRoutingMode(data.routingMode);
      
      // Auto-select citations of the last message if available
      if (data.citations && data.citations.length > 0) {
        setSelectedCitationMessage(newAssistantMsg);
      }

    } catch (err: any) {
      console.error("Chat error:", err);
      // Append error message to chat
      setMessages(prev => [...prev, {
        id: 'msg-error-' + Date.now(),
        role: 'assistant',
        content: `Error: ${err.message || "Failed to contact Tanzanian legal assistant. Ensure the GEMINI_API_KEY secret is active."}`,
        timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
        language: language,
        routingMode: 'LOCAL_LIBRARY',
        retrievalConfidence: 0,
        citations: [],
        groundingSources: []
      }]);
    } finally {
      setIsGenerating(false);
      fetchStatusAndDocs(); // Refresh chunk/doc counts
    }
  };

  // Upload document
  const handleUploadDocument = async (name: string, base64: string) => {
    try {
      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, base64 })
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Failed to process document");
      }
      await fetchStatusAndDocs();
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  // Delete document
  const handleDeleteDocument = async (id: string) => {
    try {
      const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Failed to delete document");
      }
      await fetchStatusAndDocs();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to delete document");
    }
  };

  // Clear chat thread
  const handleClearChat = () => {
    setMessages([]);
    setCurrentEvaluation(undefined);
    setRetrievalConfidence(0);
    setRoutingMode('LOCAL_LIBRARY');
    setSelectedCitationMessage(null);
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] text-[#1A1A1A] flex flex-col antialiased font-sans">
      {/* Top Header */}
      <header className="border-b border-[#E0DBCF] bg-white/70 backdrop-blur-md sticky top-0 z-50 px-8 py-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-white border-2 border-[#1A1A1A] p-2.5 rounded-xl text-[#008C45] shadow-[2px_2px_0_rgba(26,26,26,1)]">
            <Scale className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold tracking-tight italic font-serif text-[#1A1A1A]">
              Sheria Tanzania <span className="text-[#008C45] font-normal not-italic text-sm ml-2 uppercase tracking-widest font-sans">Legal AI Assist</span>
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] font-sans text-gray-500 font-bold">
              Hybrid RAG & Web Search Engine
            </p>
          </div>
        </div>

        {/* Global System Banner Stats */}
        <div className="flex items-center gap-3.5 flex-wrap">
          <div className="px-3.5 py-1.5 bg-white border border-[#E0DBCF] rounded-xl flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#008C45]" />
            <span className="text-[10px] font-sans font-bold text-gray-400">Index Size:</span>
            <span className="text-[10px] font-sans font-bold text-[#1A1A1A]">
              {systemStatus.totalChunks} Chunks
            </span>
          </div>

          <div className="px-3.5 py-1.5 bg-white border border-[#E0DBCF] rounded-xl flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EFA00B]" />
            <span className="text-[10px] font-sans font-bold text-gray-400">LLM Model:</span>
            <span className="text-[10px] font-sans font-bold text-[#1A1A1A]">Gemini 3.5</span>
          </div>

          {systemStatus.apiKeyStatus === 'missing' ? (
            <div className="px-3.5 py-1.5 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-2 shadow-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="text-[10px] font-sans font-bold">API KEY REQUIRED</span>
            </div>
          ) : (
            <div className="px-3.5 py-1.5 bg-white border-2 border-[#1A1A1A] text-black rounded-xl flex items-center gap-2 shadow-[2px_2px_0_rgba(26,26,26,1)]">
              <ShieldCheck className="w-4 h-4 text-[#008C45] shrink-0" />
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider">
                {currentEvaluation ? `${currentEvaluation.overallScore}% Accuracy` : 'Ready'}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Main Grid Workspace */}
      <main className="flex-1 p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-7xl mx-auto w-full">
        
        {/* Left Column (Index & Metrics Controls) - taking 5 grid cols */}
        <div className="xl:col-span-5 flex flex-col gap-6">
          
          {/* Document Repository */}
          <div className="flex-1 min-h-[350px]">
            <DocumentManager 
              documents={documents}
              onUpload={handleUploadDocument}
              onDelete={handleDeleteDocument}
            />
          </div>

          {/* Real-time LLM-as-a-Judge audit dials */}
          <MetricsPanel 
            evaluation={currentEvaluation}
            retrievalConfidence={retrievalConfidence}
            routingMode={routingMode}
          />
        </div>

        {/* Right Column (Chat & Citation Drawer) - taking 7 grid cols */}
        <div className="xl:col-span-7 flex flex-col gap-6 min-h-[500px]">
          
          {/* Main Chat Assistant Panel */}
          <div className="flex-1 min-h-[400px]">
            <ChatPanel 
              messages={messages}
              onSendMessage={handleSendMessage}
              onClearChat={handleClearChat}
              isGenerating={isGenerating}
              onSelectCitationMessage={(msg) => setSelectedCitationMessage(msg)}
            />
          </div>

          {/* Grounding Citations display */}
          <div className="h-[250px] xl:h-[300px]">
            <CitationDrawer 
              citations={selectedCitationMessage ? selectedCitationMessage.citations : []}
              onClose={() => setSelectedCitationMessage(null)}
            />
          </div>

        </div>

      </main>

      {/* Footer disclaimer and references */}
      <footer className="border-t border-[#E0DBCF] bg-white py-6 text-center text-[10px] font-sans text-gray-500 px-6">
        <p>
          Disclaimer: This AI Assistant is a hybrid grounding tool for educational and legal research purposes, utilizing actual laws of Tanzania. It is not a substitute for professional legal counsel.
        </p>
        <p className="mt-1 text-gray-400 font-sans">
          Built with Gemini 3.5 & Google Search Grounding for AI Studio. CAP 29, CAP 21, and Constitutional Amendment Acts referenced.
        </p>
      </footer>
    </div>
  );
}
