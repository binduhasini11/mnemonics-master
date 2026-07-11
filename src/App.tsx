import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  BookOpen,
  Bookmark,
  Trash2,
  Check,
  RotateCcw,
  Plus,
  HelpCircle,
  ChevronRight,
  Info,
  ListFilter,
  MessageSquare,
  X,
  BookMarked
} from "lucide-react";

// Types
interface ExplanationItem {
  letter: string;
  meaning: string;
}

interface MnemonicResult {
  acronym: string;
  phrase: string;
  explanation: ExplanationItem[];
  quickTip: string;
  feedbackPrompt: string;
  studentClass: string;
  subject: string;
  topic: string;
  timestamp: number;
}

interface SavedMnemonic extends MnemonicResult {
  id: string;
}

// CBSE Inspiration Examples
const INSPIRATIONS = [
  {
    studentClass: "10",
    subject: "Science (Chemistry)",
    topic: "Reactivity Series of Metals: Potassium, Sodium, Calcium, Magnesium, Aluminium, Zinc, Iron",
    displayTitle: "Metal Reactivity Series",
    previewText: "Potassium, Sodium, Calcium..."
  },
  {
    studentClass: "9",
    subject: "Geography",
    topic: "Neighboring Countries of India: Afghanistan, Pakistan, China, Nepal, Bhutan, Myanmar, Bangladesh",
    displayTitle: "India's Neighbors",
    previewText: "Afghanistan, Pakistan, China..."
  },
  {
    studentClass: "10",
    subject: "Social Science",
    topic: "Sovereign, Socialist, Secular, Democratic, Republic (Core Preamble principles in order)",
    displayTitle: "Preamble Principles",
    previewText: "Sovereign, Socialist, Secular..."
  },
  {
    studentClass: "11",
    subject: "Physics",
    topic: "Fundamental Forces of Nature: Strong Nuclear, Electromagnetic, Weak Nuclear, Gravitational",
    displayTitle: "Fundamental Forces",
    previewText: "Strong, Electromagnetic, Weak..."
  },
  {
    studentClass: "12",
    subject: "Biology",
    topic: "Stages of Cell Cycle Mitosis: Prophase, Metaphase, Anaphase, Telophase",
    displayTitle: "Mitosis Cell Division",
    previewText: "Prophase, Metaphase, Anaphase..."
  }
];

const CBSE_SUBJECTS = [
  "Science",
  "Social Science",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
  "Civics",
  "Economics"
];

export default function App() {
  // Form State
  const [studentClass, setStudentClass] = useState<string>("10");
  const [subject, setSubject] = useState<string>("");
  const [topic, setTopic] = useState<string>("");
  const [tone, setTone] = useState<string>("Fun & Playful");

  // Interaction State
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentMnemonic, setCurrentMnemonic] = useState<MnemonicResult | null>(null);
  const [refinementText, setRefinementText] = useState<string>("");
  const [showRefiner, setShowRefiner] = useState<boolean>(false);
  const [justSaved, setJustSaved] = useState<boolean>(false);

  // Library State
  const [savedMnemonics, setSavedMnemonics] = useState<SavedMnemonic[]>([]);
  const [filterSubject, setFilterSubject] = useState<string>("All");
  const [filterClass, setFilterClass] = useState<string>("All");

  // Load saved library on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("mnemonics_master_saved");
      if (stored) {
        setSavedMnemonics(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load saved mnemonics", e);
    }
  }, []);

  // Save to localStorage whenever list changes
  const saveToLocalStorage = (list: SavedMnemonic[]) => {
    localStorage.setItem("mnemonics_master_saved", JSON.stringify(list));
    setSavedMnemonics(list);
  };

  // Pre-load an inspiration example
  const loadInspiration = (item: typeof INSPIRATIONS[0]) => {
    setStudentClass(item.studentClass);
    setSubject(item.subject);
    setTopic(item.topic);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Generate main mnemonic
  const handleGenerate = async (e?: React.FormEvent, isRefinement = false) => {
    if (e) e.preventDefault();
    if (!subject.trim()) {
      setError("Please fill in your Weak Subject.");
      return;
    }
    if (!topic.trim()) {
      setError("Please enter the concept or items you want to remember.");
      return;
    }

    setLoading(true);
    setError(null);
    setJustSaved(false);

    try {
      const response = await fetch("/api/mnemonic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentClass,
          subject: subject.trim(),
          topic: topic.trim(),
          tone,
          refinementPrompt: isRefinement ? refinementText.trim() : undefined
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate mnemonic.");
      }

      const data = await response.json();
      
      setCurrentMnemonic({
        ...data,
        studentClass,
        subject: subject.trim(),
        topic: topic.trim(),
        timestamp: Date.now()
      });
      
      if (isRefinement) {
        setRefinementText("");
        setShowRefiner(false);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Save current mnemonic to library
  const handleSaveToLibrary = () => {
    if (!currentMnemonic) return;
    
    const exists = savedMnemonics.some(
      m => m.acronym === currentMnemonic.acronym && mneEqual(m.topic, currentMnemonic.topic)
    );
    
    if (exists) {
      setJustSaved(true);
      return;
    }

    const newItem: SavedMnemonic = {
      ...currentMnemonic,
      id: `mne_${Date.now()}`
    };

    const updated = [newItem, ...savedMnemonics];
    saveToLocalStorage(updated);
    setJustSaved(true);
  };

  const mneEqual = (a: string, b: string) => {
    return a.trim().toLowerCase() === b.trim().toLowerCase();
  };

  // Remove mnemonic from library
  const handleRemove = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedMnemonics.filter(m => m.id !== id);
    saveToLocalStorage(updated);
  };

  const savedSubjects = Array.from(new Set(savedMnemonics.map(m => m.subject.split(" ")[0].replace(/[^a-zA-Z]/g, ""))));

  const filteredSaved = savedMnemonics.filter(m => {
    const matchesSubject = filterSubject === "All" || m.subject.toLowerCase().includes(filterSubject.toLowerCase());
    const matchesClass = filterClass === "All" || m.studentClass === filterClass;
    return matchesSubject && matchesClass;
  });

  return (
    <div className="min-h-screen bg-[#FAF3E0] text-slate-900 font-sans selection:bg-yellow-200 pb-16">
      
      {/* Neo-Brutalist Header */}
      <header className="border-b-8 border-black bg-white sticky top-0 z-10 py-5 px-6 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-400 border-4 border-black text-black font-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-black tracking-tighter text-black uppercase leading-none">
                MNEMONICS MASTER
              </h1>
              <p className="text-xs font-bold tracking-widest text-slate-500 uppercase mt-1">
                The Memory Coach for CBSE • Class 6–12
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <a 
              href="#study-deck" 
              className="flex items-center gap-2 text-xs font-black text-black bg-yellow-400 hover:bg-yellow-500 border-2 border-black px-4 py-2.5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all uppercase tracking-wider"
            >
              <BookMarked className="w-4 h-4" />
              Study Deck ({savedMnemonics.length})
            </a>
          </div>
        </div>
      </header>

      {/* Hero Welcome Banner */}
      <section className="bg-white border-b-8 border-black py-10 px-6 md:px-12">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <span className="text-xs font-mono font-black uppercase tracking-widest text-black bg-yellow-400 border-2 border-black px-4 py-1.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            🧠 Learn Fast. Remember Forever.
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-black tracking-tighter text-black uppercase leading-none pt-2">
            Stop Cramming.<br/>Start Remembering.
          </h2>
          <p className="text-slate-600 text-sm md:text-base font-bold max-w-xl mx-auto leading-relaxed">
            Struggling with a CBSE science process, history timeline, geography list, or biology phases? 
            Fill in your details below and your coach will craft a catchy acronym for you!
          </p>
        </div>
      </section>

      {/* Main Workspace Layout */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Panel: Form Input & Inspirations (5 Columns) */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Input Form Card */}
            <div className="bg-white border-8 border-black p-6 md:p-8 relative shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <h3 className="font-display text-xl font-black text-black uppercase tracking-tight flex items-center gap-2 mb-6">
                <BookOpen className="w-5 h-5 text-black" />
                Mnemonic Request
              </h3>
              
              <form onSubmit={(e) => handleGenerate(e, false)} className="space-y-6">
                
                {/* CBSE Class Selector */}
                <div className="space-y-2">
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-400">
                    Select CBSE Class
                  </label>
                  <div className="grid grid-cols-7 gap-1 bg-black p-1 border-2 border-black">
                    {["6", "7", "8", "9", "10", "11", "12"].map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setStudentClass(cls)}
                        className={`py-2 text-xs font-black transition-all ${
                          studentClass === cls
                            ? "bg-yellow-400 text-black border-2 border-black"
                            : "text-white hover:bg-slate-800"
                        }`}
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Weak Subject Input */}
                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <label htmlFor="subject" className="block text-xs font-black uppercase tracking-widest text-slate-400">
                      Weak Subject
                    </label>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">e.g., Chemistry, Biology</span>
                  </div>
                  <input
                    id="subject"
                    type="text"
                    required
                    placeholder="Enter subject name..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full p-3 border-2 border-black font-bold outline-hidden focus:bg-yellow-50 text-slate-900"
                  />
                  
                  {/* Subject Quick Tags */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {CBSE_SUBJECTS.slice(0, 6).map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setSubject(sub)}
                        className="text-[11px] font-black uppercase border-2 border-black bg-white hover:bg-yellow-400 text-black px-2.5 py-1 transition-all"
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Topic / Content to remember */}
                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <label htmlFor="topic" className="block text-xs font-black uppercase tracking-widest text-slate-400">
                      Terms to Remember
                    </label>
                    <span className="text-[10px] text-black font-black bg-yellow-400 px-2 py-0.5 border border-black uppercase">
                      In Order!
                    </span>
                  </div>
                  <textarea
                    id="topic"
                    required
                    rows={4}
                    placeholder="E.g., 'Prophase, Metaphase, Anaphase, Telophase' or list them separated by commas."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full h-32 p-3 border-2 border-black font-bold resize-none outline-hidden focus:bg-yellow-50 text-slate-900 leading-relaxed"
                  />
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                    💡 Hint: Place commas between the main list terms.
                  </p>
                </div>

                {/* Acronym Tone Style */}
                <div className="space-y-2">
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-400">
                    Acronym Personality / Tone
                  </label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full p-3 border-2 border-black font-bold outline-hidden focus:bg-yellow-50 text-slate-900 bg-white"
                  >
                    <option value="Fun & Playful">😄 Fun & Playful (Cute word or catchy phrase)</option>
                    <option value="Scientific & Logical">🔬 Scientific & Direct (No-nonsense mnemonic)</option>
                    <option value="Short & Catchy">⚡ Short & Snappy (Quickest to memorize)</option>
                    <option value="Funny Story">🎭 Silly Story (Hilarious linking text)</option>
                  </select>
                </div>

                {/* Generate Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full bg-black text-white p-5 font-black text-xl tracking-widest border-4 border-black hover:bg-yellow-500 hover:text-black transition-colors shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 ${
                    loading ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                  }`}
                >
                  {loading ? "GENERATING MAGIC..." : "GENERATE MAGIC"}
                </button>
              </form>

              {error && (
                <div className="mt-6 p-4 border-4 border-black bg-red-100 text-xs font-bold text-red-900">
                  <strong className="uppercase">Error:</strong> {error}
                </div>
              )}
            </div>

            {/* Inspiration Deck */}
            <div className="bg-white border-4 border-black p-6 space-y-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-widest text-black flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-black" />
                  CBSE presets
                </h4>
                <span className="text-[10px] font-black text-slate-400 uppercase">Class 9–12 presets</span>
              </div>
              <p className="text-xs text-slate-600 font-bold">
                Select a high-yield topic to load prefilled parameters:
              </p>
              
              <div className="space-y-2">
                {INSPIRATIONS.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => loadInspiration(item)}
                    className="w-full text-left p-3.5 border-2 border-black hover:bg-yellow-400 bg-white transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black bg-black text-white px-1.5 py-0.5 uppercase">
                          CLASS {item.studentClass}
                        </span>
                        <span className="text-xs font-black text-black group-hover:underline">
                          {item.displayTitle}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium line-clamp-1">
                        {item.previewText}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-black group-hover:translate-x-1 transition-transform shrink-0" />
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Right Panel: Active Canvas & Generated Output (7 Columns) */}
          <div className="lg:col-span-7 space-y-8">

            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  key="loading-stage"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-white border-8 border-black p-12 text-center space-y-8 shadow-[20px_20px_0px_0px_rgba(0,0,0,1)]"
                >
                  <div className="relative inline-flex">
                    <div className="w-20 h-20 bg-yellow-400 border-4 border-black text-black font-black rounded-none flex items-center justify-center text-4xl animate-spin shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                      🧠
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-display text-2xl font-black text-black uppercase tracking-tight">
                      Brainstorming Mnemonic...
                    </h4>
                    <p className="text-slate-600 font-bold text-sm max-w-md mx-auto leading-relaxed">
                      "I am building a smart English word connection, checking letter patterns, and composing a memorable key phrase for your Class {studentClass} exam prep!"
                    </p>
                  </div>

                  <div className="p-4 bg-yellow-100 border-2 border-black font-bold italic text-xs max-w-sm mx-auto">
                    "Scientists say linking facts to a structured story or acronym increases long-term retention by up to 300%!"
                  </div>
                </motion.div>
              ) : currentMnemonic ? (
                <motion.div
                  key="result-stage"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-8"
                >
                  {/* Outer Frame with Neo-Brutalist Terminal aesthetics */}
                  <div className="bg-white border-8 border-black flex flex-col shadow-[20px_20px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
                    
                    {/* Header Terminal style */}
                    <div className="bg-black text-white px-6 py-4 flex justify-between items-center">
                      <span className="text-xs font-bold tracking-[0.3em] uppercase">
                        CLASS {currentMnemonic.studentClass} • {currentMnemonic.subject}
                      </span>
                      <div className="flex space-x-2 shrink-0">
                        <div className="w-3 h-3 bg-red-500 border border-black"></div>
                        <div className="w-3 h-3 bg-yellow-500 border border-black"></div>
                        <div className="w-3 h-3 bg-green-500 border border-black"></div>
                      </div>
                    </div>

                    {/* Main Flashcard Content */}
                    <div className="p-8 md:p-12 flex-1 flex flex-col justify-center items-center text-center space-y-8">
                      
                      <div className="space-y-2">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
                          Generated Acronym
                        </p>
                        <h2 className="text-6xl md:text-8xl leading-none font-black text-black tracking-tighter uppercase select-all">
                          {currentMnemonic.acronym}
                        </h2>

                        {currentMnemonic.phrase && (
                          <div className="pt-4 max-w-lg">
                            <p className="text-xl md:text-2xl font-black text-black bg-yellow-400 border-2 border-black px-4 py-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] italic">
                              "{currentMnemonic.phrase}"
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Explanation details list */}
                      <div className="w-full max-w-md pt-4">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest text-left mb-3">
                          Full Form Breakdown
                        </p>
                        <div className="flex flex-col space-y-4 text-left border-l-8 border-yellow-400 pl-6">
                          {currentMnemonic.explanation.map((item, idx) => (
                            <div key={idx} className="flex items-baseline gap-2">
                              <span className="font-black text-2xl text-black">{item.letter}</span>
                              <span className="text-xl font-bold text-slate-600">
                                {item.meaning.startsWith(item.letter) || item.meaning.startsWith(item.letter.toLowerCase()) 
                                  ? item.meaning.slice(1) 
                                  : ` - ${item.meaning}`}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>

                    {/* Coach's Quick Tip Bar */}
                    <div className="p-8 bg-yellow-100 border-t-8 border-black flex items-start gap-4">
                      <div className="w-12 h-12 bg-black text-yellow-400 rounded-none border-2 border-black flex items-center justify-center font-black text-2xl shrink-0">
                        !
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Coach Quick Tip</p>
                        <p className="font-bold italic text-slate-900 text-lg leading-snug">
                          {currentMnemonic.quickTip}
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* Feedback bar & Save actions */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white border-4 border-black p-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                    <div className="max-w-xs">
                      <p className="text-sm font-black text-black uppercase leading-tight tracking-tight">
                        “{currentMnemonic.feedbackPrompt}”
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={handleSaveToLibrary}
                        className={`px-6 py-3 border-4 border-black font-black text-xs uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer ${
                          justSaved 
                            ? "bg-green-400 text-black" 
                            : "bg-white text-black hover:bg-yellow-400"
                        }`}
                      >
                        {justSaved ? "✓ Saved in Deck!" : "Save to Deck"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowRefiner(true)}
                        className="px-6 py-3 bg-black text-white border-4 border-black font-black text-xs uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-0.5 active:translate-y-0.5 hover:bg-yellow-400 hover:text-black transition-all cursor-pointer"
                      >
                        Try another
                      </button>
                    </div>
                  </div>

                  {/* Refinement slide-out prompt box */}
                  {showRefiner && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-white border-4 border-black p-6 space-y-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
                    >
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-black" />
                          Specify your feedback
                        </h5>
                        <button
                          type="button"
                          onClick={() => setShowRefiner(false)}
                          className="text-slate-500 hover:text-black font-black cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={refinementText}
                          onChange={(e) => setRefinementText(e.target.value)}
                          placeholder="E.g., 'Make it simpler', 'Make the phrase funny', 'Use a shorter word'"
                          className="flex-1 p-3 border-2 border-black font-bold outline-hidden focus:bg-yellow-50 text-slate-950"
                        />
                        <button
                          type="button"
                          onClick={() => handleGenerate(undefined, true)}
                          disabled={loading || !refinementText.trim()}
                          className="bg-black text-white hover:bg-yellow-400 hover:text-black border-2 border-black px-6 py-3 font-black text-xs uppercase tracking-wider transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
                        >
                          Regenerate
                        </button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                <div className="bg-white border-8 border-black p-12 text-center space-y-6 shadow-[20px_20px_0px_0px_rgba(0,0,0,1)]">
                  <div className="w-20 h-20 bg-yellow-400 border-4 border-black text-black font-black flex items-center justify-center text-4xl mx-auto shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    ✏️
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-display text-2xl font-black text-black uppercase tracking-tight">
                      Mnemonic Canvas Ready
                    </h4>
                    <p className="text-slate-600 font-bold text-sm max-w-sm mx-auto leading-relaxed">
                      Select an inspiration example on the left, or input your CBSE facts to see them transform instantly.
                    </p>
                  </div>
                </div>
              )}
            </AnimatePresence>

          </div>

        </div>

        {/* Saved Study Deck Area */}
        <section id="study-deck" className="mt-16 border-t-8 border-black pt-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h3 className="font-display text-3xl font-black text-black uppercase tracking-tight flex items-center gap-3">
                <BookMarked className="w-6 h-6" />
                My Saved Study Deck
              </h3>
              <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mt-1">
                Review your mnemonics regularly before exam days to optimize retrieval!
              </p>
            </div>

            {/* Filter controls */}
            {savedMnemonics.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 bg-white border-2 border-black p-2.5">
                <ListFilter className="w-4 h-4 text-black shrink-0" />
                <span className="text-xs font-black uppercase text-slate-500">Filter Deck:</span>
                
                <select
                  value={filterSubject}
                  onChange={(e) => setFilterSubject(e.target.value)}
                  className="text-xs font-bold bg-white border border-slate-300 rounded-none px-2 py-1 outline-hidden"
                >
                  <option value="All">All Subjects</option>
                  {savedSubjects.map((sub, i) => (
                    <option key={i} value={sub}>{sub}</option>
                  ))}
                </select>

                <select
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="text-xs font-bold bg-white border border-slate-300 rounded-none px-2 py-1 outline-hidden"
                >
                  <option value="All">All Classes</option>
                  {["6", "7", "8", "9", "10", "11", "12"].map((cls) => (
                    <option key={cls} value={cls}>Class {cls}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {savedMnemonics.length === 0 ? (
            <div className="bg-white border-4 border-black p-10 text-center text-slate-500 font-bold shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
              <p className="uppercase tracking-wide">Your Study Deck is currently empty.</p>
              <p className="text-xs text-slate-400 mt-2">Generate an acronym above, then click "Save to Deck" to build your custom flashcards!</p>
            </div>
          ) : filteredSaved.length === 0 ? (
            <div className="bg-white border-4 border-black p-10 text-center text-slate-500 font-bold shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
              <p className="uppercase tracking-wide">No saved items match selected filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSaved.map((mne) => (
                <div
                  key={mne.id}
                  onClick={() => {
                    setCurrentMnemonic(mne);
                    setStudentClass(mne.studentClass);
                    setSubject(mne.subject);
                    setTopic(mne.topic);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`bg-white border-4 border-black p-5 transition-all cursor-pointer relative flex flex-col justify-between group shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 ${
                    currentMnemonic?.acronym === mne.acronym && mneEqual(mne.topic, currentMnemonic.topic)
                      ? "bg-yellow-50 border-yellow-500 ring-2 ring-black"
                      : "border-black"
                  }`}
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3 border-b-2 border-black pb-2">
                      <div className="flex gap-1">
                        <span className="text-[9px] font-black bg-black text-white px-2 py-0.5">
                          CLASS {mne.studentClass}
                        </span>
                        <span className="text-[9px] font-black bg-yellow-400 text-black px-2 py-0.5 border border-black max-w-[110px] truncate uppercase">
                          {mne.subject}
                        </span>
                      </div>
                      
                      <button
                        type="button"
                        onClick={(e) => handleRemove(mne.id, e)}
                        className="text-slate-400 hover:text-red-600 p-1 rounded-none transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Acronym Word */}
                    <h4 className="font-display text-2xl font-black text-black uppercase group-hover:underline">
                      {mne.acronym}
                    </h4>

                    {mne.phrase && (
                      <p className="text-xs text-slate-800 italic font-bold mt-1 line-clamp-1">
                        "{mne.phrase}"
                      </p>
                    )}

                    <p className="text-slate-600 font-medium text-[11px] mt-3 line-clamp-2 leading-relaxed">
                      <strong>Content:</strong> {mne.topic}
                    </p>
                  </div>

                  <div className="border-t border-black mt-4 pt-3 flex items-center justify-between text-[10px] font-bold uppercase text-slate-500">
                    <span>{mne.explanation.length} key terms</span>
                    <span className="text-black font-black group-hover:underline">
                      Review Coach →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>

      {/* Footer style matching theme */}
      <footer className="border-t-8 border-black bg-white py-12 px-6 text-center text-slate-500 text-xs">
        <div className="max-w-4xl mx-auto space-y-3">
          <p className="font-display font-black text-black uppercase tracking-tight text-lg">
            MNEMONICS MASTER • CBSE COOPERATIVE MEMORY
          </p>
          <p className="max-w-md mx-auto leading-relaxed font-bold text-slate-600">
            A high-efficiency recall generator for CBSE Class 6-12 students. Simplify chemistry metals, geography borders, biology phases, or historical timelines in 10 seconds.
          </p>
          <div className="pt-3 flex justify-center gap-4 text-[10px] font-black uppercase text-slate-400">
            <span>Class 6–12 CBSE Syllabus Ready</span>
            <span>•</span>
            <span>Made with Gemini AI</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
