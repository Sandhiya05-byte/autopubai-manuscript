import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, CheckCircle2, Download, Eraser, Settings2, Sparkles, ChevronRight, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const TEMPLATES = [
    { id: 'IEEE', name: 'IEEE Manuscript', description: 'Dual-column, Times New Roman, specific caption styling.' },
    { id: 'APA', name: 'APA 7th Edition', description: 'Double-spaced, professional header, specific citation rules.' },
    { id: 'NATURE', name: 'Nature Journal', description: 'High-fidelity layout, specific font hierarchies.' },
];

const TRANSLATIONS = {
    English: {
        subtitle: "Precision AI-driven formatting for world-class publications.",
        sourceFile: "Source File",
        dropManuscript: "Drop Manuscript",
        docxOnly: "Word .docx format only",
        targetFormat: "Target Format",
        displayLanguage: "Display Language",
        initializeBtn: "Initialize Transformation",
        transforming: "Transforming...",
        checkPlagiarism: "Check Plagiarism",
        checkingIntegrity: "Checking Integrity...",
        smartPreview: "Smart Preview & Analysis",
        uniqueness: "Uniqueness:",
        downloadDocx: "Download DOCX",
        originalityAnalysis: "Originality Analysis",
        risk: "Risk",
        insights: "Insights",
        recommendations: "Recommendations",
        potentialSources: "Potential Sources",
        aiProcessing: "AI Processing Active",
        mappingStructures: "Mapping semantic structures to standards...",
        awaitingUpload: "Awaiting High-Value Manuscript Upload",
        abstract: "Abstract—",
        unload: "Unload",
        translating: "Translating...",
        simulationMode: "Simulation Mode (Quota Exceeded)"
    },
    Hindi: {
        subtitle: "वर्ल्ड क्लास पब्लिकेशंस के लिए सटीक एआई-संचालित फ़ॉर्मेटिंग।",
        sourceFile: "स्रोत फ़ाइल",
        dropManuscript: "पांडुलिपि यहाँ डालें",
        docxOnly: "केवल वर्ड .docx फॉर्मेट",
        targetFormat: "लक्ष्य प्रारूप",
        displayLanguage: "प्रदर्शन भाषा",
        initializeBtn: "रूपांतरण शुरू करें",
        transforming: "रूपांतरित हो रहा है...",
        checkPlagiarism: "साहित्यिक चोरी जाँचें",
        checkingIntegrity: "शुद्धता की जाँच हो रही है...",
        smartPreview: "पूर्वावलोकन और विश्लेषण",
        uniqueness: "विशिष्टता:",
        downloadDocx: "DOCX डाउनलोड करें",
        originalityAnalysis: "मौलिकता विश्लेषण",
        risk: "जोखिम",
        insights: "इनसाइट्स",
        recommendations: "सिफारिशें",
        potentialSources: "संभावित स्रोत",
        aiProcessing: "एआई प्रोसेसिंग सक्रिय",
        mappingStructures: "सिमेंटिक संरचनाओं को मानकों के साथ मैप करना...",
        awaitingUpload: "पांडुलिपि अपलोड की प्रतीक्षा है",
        abstract: "सारांश—",
        unload: "हटाएं",
        translating: "अनुवाद हो रहा है...",
        simulationMode: "सिमुलेशन मोड (कोटा समाप्त)"
    },
    Tamil: {
        subtitle: "உலகத் தரம் வாய்ந்த வெளியீடுகளுக்குத் துல்லியமான AI-இயக்கப்படும் வடிவமைப்பு.",
        sourceFile: "மூலக் கோப்பு",
        dropManuscript: "கையெழுத்துப் பிரதியை இங்கே விடவும்",
        docxOnly: "Word .docx வடிவம் மட்டும்",
        targetFormat: "இலக்கு வடிவம்",
        displayLanguage: "காட்சி மொழி",
        initializeBtn: "மாற்றத்தைத் தொடங்கவும்",
        transforming: "மாற்றப்படுகிறது...",
        checkPlagiarism: "கருத்துத்திருட்டு சரிபார்க்கவும்",
        checkingIntegrity: "நேர்மை சரிபார்க்கப்படுகிறது...",
        smartPreview: "மாதிரிக்காட்சி மற்றும் பகுப்பாய்வு",
        uniqueness: "தனித்துவம்:",
        downloadDocx: "DOCX ஐப் பதிவிறக்கவும்",
        originalityAnalysis: "அசல் பகுப்பாய்வு",
        risk: "ஆபத்து",
        insights: "நுண்ணறிவு",
        recommendations: "பரிந்துரைகள்",
        potentialSources: "சாத்தியமான ஆதாரங்கள்",
        aiProcessing: "AI செயலாக்கம் செயலில் உள்ளது",
        mappingStructures: "கட்டமைப்புகளைத் தரநிலைகளுக்கு வரைபடமாக்குதல்...",
        awaitingUpload: "கையெழுத்துப் பிரதி பதிவேற்றத்திற்காகக் காத்திருக்கிறது",
        abstract: "சுருக்கம்—",
        unload: "நீக்கு",
        translating: "மொழிபெயர்க்கப்படுகிறது...",
        simulationMode: "சிமுலேஷன் பயன்முறை (கோட்டா முடிந்தது)"
    }
};

function App() {
    const [file, setFile] = useState(null);
    const [template, setTemplate] = useState('IEEE');
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState(null);
    const [activeLanguage, setActiveLanguage] = useState('English');
    const [isTranslating, setIsTranslating] = useState(false);
    const [isSimulated, setIsSimulated] = useState(false);
    const [plagiarismResult, setPlagiarismResult] = useState(null);
    const [isPlagiarismChecking, setIsPlagiarismChecking] = useState(false);

    const onDrop = useCallback(acceptedFiles => {
        setFile(acceptedFiles[0]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
        multiple: false
    });

    const handleProcess = async () => {
        if (!file) return;
        setIsProcessing(true);
        setPlagiarismResult(null);
        setActiveLanguage('English');

        const formData = new FormData();
        formData.append('file', file);
        formData.append('template', template);

        try {
            const response = await axios.post('http://localhost:8000/process', formData);
            setResult(response.data);
        } catch (error) {
            console.error("Processing failed", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleTranslate = async (lang) => {
        if (!result || lang === activeLanguage) return;
        setIsTranslating(true);
        setIsSimulated(false);

        try {
            const response = await axios.post('http://localhost:8000/translate', {
                metadata: result.metadata,
                content: result.content || [],
                target_language: lang,
                template: template,
                filename: file.name
            });
            setResult(prev => ({
                ...prev,
                metadata: response.data.metadata,
                content: response.data.content,
                download_url: response.data.download_url
            }));
            setIsSimulated(response.data.is_simulated);
            setActiveLanguage(lang);
        } catch (error) {
            console.error("Translation failed", error);
        } finally {
            setIsTranslating(false);
        }
    };

    const handlePlagiarismCheck = async () => {
        if (!file) return;
        setIsPlagiarismChecking(true);
        setPlagiarismResult(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post('http://localhost:8000/plagiarism', formData);
            setPlagiarismResult(response.data);
        } catch (error) {
            console.error("Plagiarism check failed", error);
        } finally {
            setIsPlagiarismChecking(false);
        }
    };

    return (
        <div className="min-h-screen relative overflow-hidden selection:bg-indigo-500/30">
            {/* Background Decorations */}
            <div className="orb orb-primary" />
            <div className="orb orb-secondary" />

            <div className="relative z-10 p-8 max-w-7xl mx-auto">
                <header className="mb-12 text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl font-[900] mb-4 tracking-tighter"
                    >
                        autopub <span className="gradient-text">AI</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-zinc-500 text-base font-medium tracking-wide max-w-xl mx-auto uppercase letter-spacing-[0.1em]"
                    >
                        {TRANSLATIONS[activeLanguage].subtitle}
                    </motion.p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-20">
                    {/* Controls Column */}
                    <div className="lg:col-span-4 space-y-8">
                        <div className="card space-y-12">
                            {/* Step 1: Upload */}
                            <section>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-black text-sm">1</div>
                                    <h2 className="text-sm font-black uppercase tracking-widest text-zinc-400 italic">
                                        {TRANSLATIONS[activeLanguage].sourceFile}
                                    </h2>
                                </div>

                                <div
                                    {...getRootProps()}
                                    className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer relative overflow-hidden ${isDragActive ? 'bg-indigo-500/10 border-indigo-400' : 'border-zinc-800 hover:border-zinc-700 hover:bg-white/5'
                                        }`}
                                >
                                    <input {...getInputProps()} />
                                    {file ? (
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-3 truncate">
                                                <FileText size={24} className="text-indigo-400" />
                                                <span className="text-xs font-bold truncate text-zinc-200">{file.name}</span>
                                            </div>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                                className="text-[10px] text-zinc-500 hover:text-rose-400 transition-colors uppercase font-black"
                                            >
                                                [REMOVE]
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-2">
                                            <Upload size={20} className="text-zinc-600" />
                                            <p className="text-[10px] font-black uppercase tracking-tighter text-zinc-500">{TRANSLATIONS[activeLanguage].dropManuscript}</p>
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* Step 2: Template */}
                            <section>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-8 h-8 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 font-black text-sm">2</div>
                                    <h2 className="text-sm font-black uppercase tracking-widest text-zinc-400 italic">
                                        {TRANSLATIONS[activeLanguage].targetFormat}
                                    </h2>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    {TEMPLATES.map(t => (
                                        <button
                                            key={t.id}
                                            onClick={() => setTemplate(t.id)}
                                            className={`p-3 rounded-xl border-2 transition-all text-left group ${template === t.id
                                                ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-500/20'
                                                : 'border-zinc-800 text-zinc-500 hover:border-zinc-700'
                                                }`}
                                        >
                                            <div className="font-black text-[10px] uppercase tracking-tighter mb-1">{t.name}</div>
                                            <div className="text-[9px] opacity-40 group-hover:opacity-100 transition-opacity line-clamp-1">{t.description}</div>
                                        </button>
                                    ))}
                                </div>
                            </section>

                            {/* Step 3: Localization */}
                            <section>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-black text-sm">3</div>
                                    <h2 className="text-sm font-black uppercase tracking-widest text-zinc-400 italic">
                                        {TRANSLATIONS[activeLanguage].displayLanguage}
                                    </h2>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {['English', 'Hindi', 'Tamil'].map(lang => (
                                        <button
                                            key={lang}
                                            disabled={!result || isTranslating}
                                            onClick={() => handleTranslate(lang)}
                                            className={`py-2.5 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${activeLanguage === lang
                                                ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400 shadow-lg shadow-emerald-500/10'
                                                : 'border-zinc-800 text-zinc-600 hover:border-zinc-700 disabled:opacity-30'
                                                }`}
                                        >
                                            {isTranslating && activeLanguage !== lang ? '...' : lang}
                                        </button>
                                    ))}
                                </div>
                            </section>

                            {/* Final Action Integration */}
                            <div className="pt-8 border-t border-zinc-800/50 space-y-4">
                                <button
                                    disabled={!file || isProcessing}
                                    onClick={handleProcess}
                                    className="gradient-btn w-full py-5 rounded-2xl text-white font-black text-base shadow-2xl flex items-center justify-center gap-3 transition-transform active:scale-95 group"
                                >
                                    {isProcessing ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <Sparkles size={18} />
                                            <span>{TRANSLATIONS[activeLanguage].initializeBtn}</span>
                                            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>

                                <button
                                    disabled={!file || isPlagiarismChecking}
                                    onClick={handlePlagiarismCheck}
                                    className="w-full py-4 rounded-xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 font-bold text-xs uppercase tracking-widest transition-all disabled:opacity-30 flex items-center justify-center gap-2"
                                >
                                    {isPlagiarismChecking ? (
                                        <>
                                            <div className="w-3 h-3 border border-zinc-500 border-t-zinc-200 rounded-full animate-spin" />
                                            <span>{TRANSLATIONS[activeLanguage].checkingIntegrity}</span>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 size={14} />
                                            <span>{TRANSLATIONS[activeLanguage].checkPlagiarism}</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Result Viewport Column */}
                    <div className="lg:col-span-8">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="card h-full flex flex-col min-h-[600px] relative border-indigo-500/10"
                        >
                            <div className="flex justify-between items-center mb-8 pb-6 border-b border-slate-700/50">
                                <h2 className="text-2xl font-black flex items-center gap-3">
                                    <Sparkles size={24} className="text-purple-400" />
                                    {TRANSLATIONS[activeLanguage].smartPreview}
                                </h2>
                                <div className="flex items-center gap-4">
                                    {(isTranslating || isSimulated) && (
                                        <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest mr-2 ${isSimulated ? 'text-amber-400' : 'text-emerald-400 animate-pulse'}`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${isSimulated ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                                            {isTranslating ? TRANSLATIONS[activeLanguage].translating : TRANSLATIONS[activeLanguage].simulationMode}
                                        </div>
                                    )}
                                    <div className="flex gap-4">
                                        {plagiarismResult && (
                                            <div className="flex items-center gap-2 bg-slate-800/50 px-4 py-2 rounded-xl border border-slate-700">
                                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{TRANSLATIONS[activeLanguage].uniqueness}</span>
                                                <span className={`text-sm font-black ${plagiarismResult.uniqueness_score > 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                                    {plagiarismResult.uniqueness_score}%
                                                </span>
                                            </div>
                                        )}
                                        {result && (
                                            <motion.a
                                                href={`http://localhost:8000/download/${result.download_url.split('/').pop()}`}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                className="px-6 py-3 bg-white text-slate-900 rounded-xl text-sm font-black flex items-center gap-2 shadow-xl hover:bg-slate-100 transition-colors"
                                            >
                                                <Download size={18} />
                                                {TRANSLATIONS[activeLanguage].downloadDocx}
                                            </motion.a>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 rounded-2xl overflow-auto bg-slate-900/50 border border-slate-700/30 p-10 custom-scroll relative">
                                <AnimatePresence mode="wait">
                                    {plagiarismResult && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="mb-8 p-8 rounded-[2rem] bg-rose-500/5 border border-rose-500/10 backdrop-blur-xl"
                                        >
                                            <div className="flex justify-between items-start mb-8">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-400">
                                                        <AlertCircle size={24} />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-lg font-black uppercase tracking-widest text-zinc-100">
                                                            {TRANSLATIONS[activeLanguage].originalityAnalysis}
                                                        </h3>
                                                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">{TRANSLATIONS[activeLanguage].integrityReport}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-[10px] text-zinc-500 uppercase font-black mb-1">{TRANSLATIONS[activeLanguage].uniqueness}</div>
                                                    <div className="text-4xl font-black text-rose-400">{plagiarismResult.uniqueness_score}%</div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <div className="space-y-4">
                                                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-1">{TRANSLATIONS[activeLanguage].insights}</p>
                                                    <ul className="space-y-3">
                                                        {plagiarismResult.insights.map((insight, i) => (
                                                            <li key={i} className="text-xs text-zinc-300 border-l-2 border-rose-500/30 pl-4 py-1 italic font-medium leading-relaxed">
                                                                {insight}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                                <div className="space-y-4">
                                                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-1">{TRANSLATIONS[activeLanguage].recommendations}</p>
                                                    <ul className="space-y-3">
                                                        {plagiarismResult.recommendations.map((rec, i) => (
                                                            <li key={i} className="text-xs text-zinc-400 flex items-start gap-3">
                                                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                                                                <span className="leading-relaxed">{rec}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>

                                            {plagiarismResult.detected_sources.length > 0 && (
                                                <div className="mt-8 pt-8 border-t border-white/5">
                                                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4">{TRANSLATIONS[activeLanguage].potentialSources}</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {plagiarismResult.detected_sources.map((source, i) => (
                                                            <span key={i} className="text-[9px] font-black px-3 py-1.5 bg-zinc-900 rounded-lg border border-white/5 text-zinc-400 uppercase tracking-tighter hover:text-rose-400 transition-colors cursor-default">
                                                                {source}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </motion.div>
                                    )}
                                    {result ? (
                                        <motion.div
                                            key="result"
                                            initial={{ opacity: 0, scale: 0.98 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="mx-auto max-w-4xl relative"
                                        >
                                            {/* Sticky Actions Bar */}
                                            <div className="sticky top-0 z-20 mb-6 p-4 rounded-2xl bg-zinc-900/80 backdrop-blur-xl border border-white/5 flex items-center justify-between shadow-2xl">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                                                        <Sparkles size={18} />
                                                    </div>
                                                    <div>
                                                        <h4 className="text-xs font-black uppercase tracking-widest text-zinc-200">{TRANSLATIONS[activeLanguage].smartPreview}</h4>
                                                        <div className="flex items-center gap-2">
                                                            <div className={`w-1.5 h-1.5 rounded-full ${isTranslating ? 'bg-indigo-400 animate-ping' : 'bg-emerald-500'}`} />
                                                            <span className="text-[10px] font-bold text-zinc-500 uppercase">
                                                                {isTranslating ? `Processing ${activeLanguage}` : `Live in ${activeLanguage}`}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {result.download_url && (
                                                    <a
                                                        href={`http://localhost:8000${result.download_url}`}
                                                        className="flex items-center gap-2 px-6 py-2 bg-indigo-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
                                                        download
                                                    >
                                                        <Download size={14} />
                                                        {TRANSLATIONS[activeLanguage].downloadBtn}
                                                    </a>
                                                )}
                                            </div>

                                            {/* Manuscript Paper Simulation */}
                                            <div className="manuscript-paper p-16 shadow-2xl rounded-sm text-slate-900 min-h-screen relative overflow-hidden">
                                                {/* IEEE Header Hint */}
                                                <div className="absolute top-8 left-16 right-16 flex justify-between text-[8px] font-bold text-slate-300 uppercase tracking-[0.2em] border-b border-slate-100 pb-2">
                                                    <span>IEEE MANUSCRIPT TEMPLATE</span>
                                                    <span>AUTOPUB AI ENGINE V1.0</span>
                                                </div>

                                                <div className="space-y-12 mt-4">
                                                    <h3 className="text-3xl font-black text-center uppercase tracking-tight leading-tight px-12 italic">
                                                        {result.metadata.title}
                                                    </h3>

                                                    <div className="flex flex-col items-center gap-6 px-12">
                                                        {Object.entries(
                                                            result.metadata.authors.reduce((acc, auth) => {
                                                                const aff = auth.affiliation || 'Independent';
                                                                if (!acc[aff]) acc[aff] = [];
                                                                acc[aff].push(auth.name);
                                                                return acc;
                                                            }, {})
                                                        ).map(([aff, names], i) => (
                                                            <div key={i} className="text-center group">
                                                                <p className="text-base font-black italic tracking-tight text-slate-900 border-b border-slate-200 inline-block px-4 transition-all group-hover:border-indigo-500">{names.join(", ")}</p>
                                                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-1 italic">{aff}</p>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    <div className="space-y-8">
                                                        <div className="space-y-4">
                                                            <div className="text-justify italic text-xs leading-relaxed border-l-8 border-slate-900 pl-8 py-4 bg-slate-50">
                                                                <span className="font-black not-italic uppercase tracking-widest mr-2 underline decoration-indigo-500 decoration-2">{TRANSLATIONS[activeLanguage].abstract}</span>
                                                                {result.metadata.abstract}
                                                            </div>

                                                            {result.metadata.keywords && result.metadata.keywords.length > 0 && (
                                                                <div className="text-justify italic text-[10px] leading-relaxed pl-8 py-2">
                                                                    <span className="font-black not-italic uppercase tracking-widest mr-2">{TRANSLATIONS[activeLanguage].keywords}</span>
                                                                    {result.metadata.keywords.join(", ")}
                                                                </div>
                                                            )}
                                                        </div>

                                                        {result.content && result.content.length > 0 ? (
                                                            <div className="columns-2 gap-12 space-y-4">
                                                                {result.content.map((p, i) => {
                                                                    const section = result.metadata.sections.find(s =>
                                                                        p.text.toLowerCase().includes(s.start_text_match?.toLowerCase().slice(0, 30))
                                                                    );

                                                                    return (
                                                                        <div key={i} className="break-inside-avoid">
                                                                            {section && (
                                                                                <h4 className="font-black uppercase text-[10px] border-b border-slate-950 inline-block pr-8 pb-0.5 mb-4 mt-8 italic">
                                                                                    {section.heading}
                                                                                </h4>
                                                                            )}
                                                                            <p className="text-justify text-[10px] leading-relaxed mb-4 indent-4">
                                                                                {p.text}
                                                                            </p>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        ) : (
                                                            <div className="columns-2 gap-12">
                                                                {result.metadata.sections.map((s, idx) => (
                                                                    <div key={idx} className="space-y-3 mb-8 break-inside-avoid">
                                                                        <h4 className="font-black uppercase text-[10px] border-b border-slate-950 inline-block pr-8 pb-0.5 italic">
                                                                            {idx + 1}. {s.heading}
                                                                        </h4>
                                                                        <div className="text-justify text-[10px] leading-relaxed py-2">
                                                                            {s.body ? s.body : (
                                                                                <div className="space-y-2 opacity-10">
                                                                                    <div className="h-2.5 bg-slate-900 w-full" />
                                                                                    <div className="h-2.5 bg-slate-900 w-11/12" />
                                                                                    <div className="h-2.5 bg-slate-900 w-4/5" />
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}

                                                        {result.metadata.references && result.metadata.references.length > 0 && (
                                                            <div className="mt-12 pt-8 border-t-2 border-slate-900">
                                                                <h4 className="text-center font-black uppercase text-[10px] tracking-[0.3em] mb-8">
                                                                    {TRANSLATIONS[activeLanguage].references}
                                                                </h4>
                                                                <div className="columns-2 gap-8">
                                                                    {result.metadata.references.map((ref, i) => {
                                                                        let refText = ref.trim();
                                                                        if (!refText.startsWith("[") || !refText.includes("]")) {
                                                                            refText = `[${i + 1}] ${refText}`;
                                                                        }
                                                                        return (
                                                                            <p key={i} className="text-[8px] leading-relaxed mb-3 text-slate-500 indent-[-1.5em] pl-[1.5em] break-inside-avoid">
                                                                                {refText}
                                                                            </p>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ) : isProcessing ? (
                                        <motion.div
                                            key="processing"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="h-full flex flex-col items-center justify-center text-center space-y-8"
                                        >
                                            <div className="relative">
                                                <div className="w-24 h-24 border-2 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin" />
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <Sparkles className="text-indigo-400 w-8 h-8 animate-pulse" />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <h3 className="text-2xl font-black uppercase tracking-widest">{TRANSLATIONS[activeLanguage].aiProcessing}</h3>
                                                <p className="text-zinc-500 font-medium text-sm">{TRANSLATIONS[activeLanguage].mappingStructures}</p>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="idle"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 0.4 }}
                                            className="h-full flex flex-col items-center justify-center text-center py-20 grayscale"
                                        >
                                            <img src="/logo.png" className="w-48 h-48 mb-8 mix-blend-screen" />
                                            <p className="text-2xl font-light text-slate-300">{TRANSLATIONS[activeLanguage].awaitingUpload}</p>
                                            <div className="mt-6 px-4 py-2 border border-slate-700 rounded-full text-xs font-mono">AUTOPUB_AI_IDLE</div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;
