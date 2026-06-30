import React from 'react';
import { ShieldCheck, Award, FileSpreadsheet, Percent, HelpCircle } from 'lucide-react';
import { MessageEvaluation } from '../types';

interface MetricsPanelProps {
  evaluation?: MessageEvaluation;
  retrievalConfidence: number;
  routingMode: 'LOCAL_LIBRARY' | 'WEB_FALLBACK' | 'HYBRID';
}

export default function MetricsPanel({ evaluation, retrievalConfidence, routingMode }: MetricsPanelProps) {
  // Use preset/default metrics if none available
  const evalData = evaluation || {
    faithfulness: 0,
    contextRecall: 0,
    answerRelevancy: 0,
    overallScore: 0,
    judgeExplanation: "Awaiting your first legal query to run automated LLM-as-a-Judge audits."
  };

  const getMetricColor = (val: number) => {
    if (val >= 90) return 'stroke-[#008C45] text-[#008C45]';
    if (val >= 70) return 'stroke-[#EFA00B] text-[#EFA00B]';
    if (val > 0) return 'stroke-red-500 text-red-500';
    return 'stroke-[#E0DBCF] text-gray-400';
  };

  const getMetricBgColor = (val: number) => {
    if (val >= 90) return 'text-[#008C45] bg-[#008C45]/10 border-[#008C45]/20';
    if (val >= 70) return 'text-black bg-[#EFA00B] border-2 border-[#1A1A1A] shadow-[3px_3px_0_rgba(0,0,0,1)]';
    if (val > 0) return 'text-red-800 bg-red-50 border-red-200';
    return 'text-gray-500 bg-white border border-[#E0DBCF]';
  };

  const CircularProgress = ({ value, label, icon: Icon, description }: { value: number; label: string; icon: any; description: string }) => {
    const radius = 32;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (value / 100) * circumference;

    return (
      <div className="flex flex-col items-center bg-white border border-[#E0DBCF] rounded-2xl p-4 text-center transition-all hover:border-[#1A1A1A] hover:shadow-md group">
        <div className="relative w-20 h-20 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background track */}
            <circle
              cx="40"
              cy="40"
              r={radius}
              className="stroke-gray-150"
              strokeWidth="5"
              fill="transparent"
            />
            {/* Value progress */}
            <circle
              cx="40"
              cy="40"
              r={radius}
              className={`transition-all duration-1000 ease-out ${getMetricColor(value)}`}
              strokeWidth="5"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-base font-bold font-sans text-[#1A1A1A]">{value > 0 ? `${value}%` : 'N/A'}</span>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5 justify-center">
          <Icon className="w-4 h-4 text-gray-500 group-hover:text-[#1A1A1A] transition-colors" />
          <h4 className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wider font-sans">{label}</h4>
        </div>
        <p className="mt-1 text-[10px] text-gray-500 max-w-[140px] leading-relaxed font-sans">
          {description}
        </p>
      </div>
    );
  };

  return (
    <div className="bg-[#F4F1E9] border-2 border-[#1A1A1A] rounded-2xl p-6 shadow-[6px_6px_0_rgba(26,26,26,1)] relative overflow-hidden">
      {/* Header section */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E0DBCF] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#008C45] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#008C45]"></span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 font-sans">
              LLM-as-a-Judge Evaluation Engine
            </span>
          </div>
          <h3 className="text-base font-bold font-serif text-[#1A1A1A] mt-1 flex items-center gap-2">
            Real-time RAG Accuracy Audit
          </h3>
        </div>

        {/* Global Score Badge */}
        <div className={`px-4 py-2 rounded-xl flex items-center gap-2.5 transition-all ${getMetricBgColor(evalData.overallScore)}`}>
          <Award className="w-5 h-5 shrink-0" />
          <div>
            <div className="text-[8px] uppercase tracking-widest font-sans font-bold opacity-80">Accuracy Index</div>
            <div className="text-base font-bold font-sans">{evalData.overallScore > 0 ? `${evalData.overallScore}%` : 'N/A'}</div>
          </div>
        </div>
      </div>

      {/* Accuracy gauges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
        <CircularProgress
          value={evalData.faithfulness}
          label="Faithfulness"
          icon={ShieldCheck}
          description="Measures factual grounding: verifies that the answer is derived strictly from legal source context without any hallucination."
        />
        <CircularProgress
          value={evalData.contextRecall}
          label="Context Recall"
          icon={FileSpreadsheet}
          description="Measures retrieval completeness: did the extracted Tanzanian law chunks cover all necessary points required for the query?"
        />
        <CircularProgress
          value={evalData.answerRelevancy}
          label="Answer Relevancy"
          icon={Percent}
          description="Measures topical utility: is the final answer perfectly matched, structured, and focused on your specific question?"
        />
      </div>

      {/* Auxiliary Performance Indicators */}
      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#E0DBCF] pt-5">
        <div className="bg-white rounded-xl p-3 border border-[#E0DBCF]">
          <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-gray-500">Retrieval Confidence</span>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 bg-gray-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-[#008C45] h-full rounded-full transition-all duration-1000"
                style={{ width: `${retrievalConfidence}%` }}
              />
            </div>
            <span className="text-xs font-sans font-bold text-[#1A1A1A]">{retrievalConfidence}%</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-3 border border-[#E0DBCF] flex flex-col justify-center">
          <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-gray-500">RAG Routing Policy</span>
          <span className="text-xs font-bold text-[#008C45] mt-1 uppercase tracking-wider font-sans">
            {routingMode === 'LOCAL_LIBRARY' && '📚 Local Laws'}
            {routingMode === 'WEB_FALLBACK' && '🌐 Search Grounding'}
            {routingMode === 'HYBRID' && '⚡ Hybrid (RAG + Search)'}
          </span>
        </div>
      </div>

      {/* Judge's Explanation */}
      <div className="mt-5 bg-white border border-[#E0DBCF] rounded-xl p-4 flex items-start gap-3">
        <HelpCircle className="w-5 h-5 text-[#EFA00B] shrink-0 mt-0.5" />
        <div>
          <h4 className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-wider font-sans">Senior Legal Auditor Notes:</h4>
          <p className="text-xs text-gray-600 mt-1 leading-relaxed italic">
            "{evalData.judgeExplanation}"
          </p>
        </div>
      </div>
    </div>
  );
}
