import React, { useState, useMemo } from 'react';
import { 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight, 
  Info, 
  Loader2, 
  Plus, 
  Search, 
  ShieldAlert, 
  Stethoscope, 
  X 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { analyzeSymptoms, HealthAnalysis } from './services/geminiService';
import { SYMPTOMS_LIST } from './constants';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<HealthAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredSymptoms = useMemo(() => {
    return SYMPTOMS_LIST.filter(s => 
      s.toLowerCase().includes(searchTerm.toLowerCase()) && 
      !selectedSymptoms.includes(s)
    );
  }, [searchTerm, selectedSymptoms]);

  const toggleSymptom = (symptom: string) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(prev => prev.filter(s => s !== symptom));
    } else {
      setSelectedSymptoms(prev => [...prev, symptom]);
      setSearchTerm('');
    }
  };

  const handleAnalyze = async () => {
    if (selectedSymptoms.length === 0) return;
    
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeSymptoms(selectedSymptoms);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze symptoms. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setSelectedSymptoms([]);
    setAnalysis(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200">
              <Stethoscope className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Aegis<span className="text-emerald-600">Health</span></h1>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
            <a href="#" className="hover:text-emerald-600 transition-colors">Dashboard</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">Health Records</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">Consultation</a>
          </div>
          <button className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-all">
            Sign In
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Symptom Checker</h2>
                <p className="text-slate-500 text-sm">Select all symptoms you are currently experiencing for a detailed AI analysis.</p>
              </div>

              {/* Search & Selection */}
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <input 
                    type="text"
                    placeholder="Search symptoms..."
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                {/* Selected Symptoms Chips */}
                <div className="flex flex-wrap gap-2">
                  <AnimatePresence>
                    {selectedSymptoms.map(s => (
                      <motion.button
                        key={s}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        onClick={() => toggleSymptom(s)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-100 hover:bg-emerald-100 transition-colors"
                      >
                        {s}
                        <X className="w-3 h-3" />
                      </motion.button>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Suggestions */}
                <div className="max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  <div className="grid grid-cols-2 gap-2">
                    {filteredSymptoms.slice(0, 10).map(s => (
                      <button
                        key={s}
                        onClick={() => toggleSymptom(s)}
                        className="flex items-center justify-between px-3 py-2 text-sm text-slate-600 bg-white border border-slate-200 rounded-lg hover:border-emerald-500 hover:text-emerald-600 transition-all text-left"
                      >
                        {s}
                        <Plus className="w-3 h-3 opacity-40" />
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  disabled={selectedSymptoms.length === 0 || isAnalyzing}
                  onClick={handleAnalyze}
                  className={cn(
                    "w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2",
                    selectedSymptoms.length === 0 
                      ? "bg-slate-200 cursor-not-allowed shadow-none" 
                      : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200"
                  )}
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing Health Data...
                    </>
                  ) : (
                    <>
                      <Activity className="w-5 h-5" />
                      Run AI Diagnosis
                    </>
                  )}
                </button>
              </div>
            </section>

            {/* Disclaimer Card */}
            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex gap-3">
              <ShieldAlert className="text-amber-600 w-5 h-5 shrink-0" />
              <p className="text-xs text-amber-800 leading-relaxed">
                <strong>Medical Disclaimer:</strong> This tool is for informational purposes only and does not constitute medical advice. Always seek the advice of a qualified health provider with any questions regarding a medical condition.
              </p>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {!analysis && !isAnalyzing && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border border-dashed border-slate-300"
                >
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                    <Stethoscope className="text-slate-300 w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Ready for Analysis</h3>
                  <p className="text-slate-500 max-w-xs mx-auto">Enter your symptoms on the left to receive a comprehensive AI-powered health prediction.</p>
                </motion.div>
              )}

              {isAnalyzing && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center space-y-4 bg-white rounded-3xl border border-slate-100 shadow-sm"
                >
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin" />
                    <Activity className="absolute inset-0 m-auto text-emerald-600 w-6 h-6 animate-pulse" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-slate-900">Processing Symptoms</p>
                    <p className="text-sm text-slate-500">Consulting medical knowledge base...</p>
                  </div>
                </motion.div>
              )}

              {analysis && !isAnalyzing && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6"
                >
                  {/* Summary Card */}
                  <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-slate-900">Analysis Results</h2>
                      <button 
                        onClick={reset}
                        className="text-sm font-medium text-slate-400 hover:text-slate-600"
                      >
                        Clear All
                      </button>
                    </div>

                    <div className="mb-8">
                      <p className="text-slate-600 leading-relaxed italic">"{analysis.summary}"</p>
                    </div>

                    {/* Probability Chart */}
                    <div className="mb-8">
                      <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Probability Distribution</h4>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analysis.predictions}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="disease" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                            <YAxis hide domain={[0, 1]} />
                            <Tooltip 
                              cursor={{ fill: '#f8fafc' }}
                              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Bar dataKey="probability" radius={[8, 8, 0, 0]} barSize={40}>
                              {analysis.predictions.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index === 0 ? '#059669' : index === 1 ? '#10b981' : '#34d399'} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Detailed Predictions */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Top Predictions</h4>
                      {analysis.predictions.map((pred, i) => (
                        <div key={pred.disease} className="group bg-slate-50 rounded-2xl p-5 border border-slate-100 hover:border-emerald-200 transition-all">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                                  {Math.round(pred.probability * 100)}% Match
                                </span>
                                <span className={cn(
                                  "text-xs font-bold px-2 py-0.5 rounded-full",
                                  pred.urgency === 'high' ? "bg-red-100 text-red-600" : 
                                  pred.urgency === 'medium' ? "bg-amber-100 text-amber-600" : 
                                  "bg-blue-100 text-blue-600"
                                )}>
                                  {pred.urgency.toUpperCase()} URGENCY
                                </span>
                              </div>
                              <h3 className="text-lg font-bold text-slate-900">{pred.disease}</h3>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                              <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                            </div>
                          </div>
                          <p className="text-sm text-slate-600 mb-4">{pred.description}</p>
                          
                          <div className="space-y-2">
                            <p className="text-xs font-bold text-slate-400 uppercase">Recommended Precautions</p>
                            <div className="flex flex-wrap gap-2">
                              {pred.precautions.map(p => (
                                <span key={p} className="flex items-center gap-1 text-xs text-slate-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                  {p}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Next Steps */}
                  <div className="bg-slate-900 rounded-3xl p-8 text-white">
                    <div className="flex items-center gap-3 mb-4">
                      <Info className="text-emerald-400 w-6 h-6" />
                      <h3 className="text-xl font-bold">Recommended Next Steps</h3>
                    </div>
                    <ul className="space-y-3 mb-6">
                      <li className="flex items-start gap-3 text-slate-300 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                        Consult with a general practitioner for a physical examination.
                      </li>
                      <li className="flex items-start gap-3 text-slate-300 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                        Monitor your temperature and symptoms for the next 48 hours.
                      </li>
                      <li className="flex items-start gap-3 text-slate-300 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                        Keep a log of when symptoms occur and their severity.
                      </li>
                    </ul>
                    <button className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold transition-all">
                      Find Nearby Clinics
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
                <Stethoscope className="text-white w-5 h-5" />
              </div>
              <span className="font-bold text-slate-900">AegisHealth AI</span>
            </div>
            <div className="flex gap-8 text-sm text-slate-500">
              <a href="#" className="hover:text-slate-900">Privacy Policy</a>
              <a href="#" className="hover:text-slate-900">Terms of Service</a>
              <a href="#" className="hover:text-slate-900">Contact Support</a>
            </div>
            <p className="text-sm text-slate-400">© 2026 Aegis Health Systems. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
