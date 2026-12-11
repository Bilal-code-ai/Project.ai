"use client";

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, FileCheck2, FileText, HelpCircle, Languages, LockKeyhole, Menu, Mic, Pause, Play, Plus, ShieldCheck, Sparkles, Trash2, Upload, Volume2, X } from "lucide-react";

type Language = "romanUrdu" | "urdu" | "english";
type Summary = string | { romanUrdu?: string; urdu?: string; english?: string };
type Result = { mode: string; model?: string; documentType: string; title: string; confidence?: number; documentText?: string; summary: Summary; extracted: { label: string; value: string; status: string }[]; checklist: string[]; uncertainFields?: string[]; sourceGuidance: string; originalFileName?: string };
type UploadedDocument = { id: string; name: string; type: string; time: string; color: string; mimeType: string; result: Result };

function summaryFor(result: Result, language: Language) {
  if (typeof result.summary === "string") return result.summary;
  return result.summary[language] || result.summary.romanUrdu || result.summary.english || "No explanation was returned.";
}

export default function Home() {
  const inputRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const [language, setLanguage] = useState<Language>("romanUrdu");
  const [languageOpen, setLanguageOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState("");
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [answerLoading, setAnswerLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocument[]>([]);
  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const languageLabel = language === "romanUrdu" ? "Roman Urdu" : language === "urdu" ? "اردو" : "English";
  const urduMode = language === "urdu";
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const updateVoices = () => { voicesRef.current = window.speechSynthesis.getVoices(); };
    updateVoices();
    window.speechSynthesis.addEventListener("voiceschanged", updateVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", updateVoices);
  }, []);
  const ui = urduMode ? {
    eyebrow: "دستاویزات، آسان وضاحت کے ساتھ",
    heading: "آپ کیا سمجھنا چاہتے ہیں؟",
    heroCopy: "بل، فارم یا سرکاری دستاویز اپ لوڈ کریں۔ سمجھے متن پڑھے گا، آسان اردو میں وضاحت کرے گا اور آپ کے سوالات کے جواب دے گا۔",
    explainIn: "وضاحت کی زبان",
    reading: "دستاویز پڑھی جا رہی ہے…",
    preparing: "متن پڑھ کر وضاحت تیار کی جا رہی ہے۔",
    drop: "دستاویز یہاں چھوڑیں",
    choose: "یا اپنے فون سے تصویر یا PDF منتخب کریں",
    upload: "دستاویز اپ لوڈ کریں",
    explanation: "آسان وضاحت",
    stopVoice: "آواز روکیں",
    playVoice: "آواز میں وضاحت سنیں",
    voiceHint: "اسی وضاحت کو سننے کے لیے بٹن دبائیں۔",
    readable: "جو متن پڑھا گیا",
    reviewOriginal: "اصل دستاویز بھی دیکھیں",
    important: "اہم معلومات",
    confirm: "عمل سے پہلے تصدیق کریں",
    next: "اگلا کیا کرنا ہے",
    steps: "مراحل",
    ask: "اس دستاویز کے بارے میں سوال کریں",
    textVoice: "تحریر یا آواز · جواب اردو میں",
    askCopy: "ایک مخصوص سوال پوچھیں۔ مثال: کیا آخری تاریخ یہاں لکھی ہے؟",
    placeholder: "اپنا سوال اردو، رومن اردو یا انگریزی میں لکھیں…",
    stopRecording: "ریکارڈنگ روکیں",
    transcribing: "تحریر بنائی جا رہی ہے…",
    voiceNote: "آواز کا سوال",
    thinking: "جواب تیار ہو رہا ہے…",
    askSamjho: "سمجھے سے پوچھیں",
    answer: "اردو میں جواب",
    playAnswer: "جواب سنیں",
    overview: "جائزہ",
    myDocuments: "میری دستاویزات",
    howWorks: "طریقہ کار",
    privacyFirst: "آپ کی رازداری سب سے اہم ہے",
    privacyNote: "دستاویزات عارضی ہیں۔ آپ کی اجازت کے بغیر کچھ بھی جمع نہیں کیا جاتا۔",
    workspace: "ورک اسپیس",
    help: "مدد",
    liveAi: "لائیو AI تجزیہ",
    demoAi: "ڈیمو تجزیہ",
    delete: "دستاویز حذف کریں",
    sourceTitle: "رہنمائی، سرکاری فیصلہ نہیں",
    sourceLink: "ماخذ کی رہنمائی دیکھیں",
    sessionOnly: "یہ دستاویز صرف اس سیشن کے لیے محفوظ ہے",
    askInLanguage: "اپنی زبان میں پوچھیں",
    askInLanguageCopy: "دستاویز اپ لوڈ کریں، پھر جس بات کو سمجھنا چاہتے ہیں اسے لکھیں یا ریکارڈ کریں۔",
    protected: "محفوظ",
    privacyBuilt: "آپ کی رازداری کے لیے بنایا گیا",
    privacyBuiltCopy: "سمجھے صرف وہی پڑھتا ہے جو آپ شیئر کرتے ہیں۔ یہ فارم جمع یا ادائیگی نہیں کرتا۔",
    privacyPromise: "ہماری رازداری کا وعدہ پڑھیں",
    recent: "حالیہ دستاویزات",
    seeAll: "سب دیکھیں",
    footer: "پاکستان میں روزمرہ سمجھ کے لیے بنایا گیا",
    privacy: "رازداری",
    version: "v0.3 لائیو فلو",
  } : {
    eyebrow: "DOCUMENTS, EXPLAINED",
    heading: "What would you like to understand?",
    heroCopy: "Upload any bill, form, or official document. Samjho reads the text, explains it in simple language, and answers your specific questions by text or voice.",
    explainIn: "Explain in",
    reading: "Reading your document…",
    preparing: "We’re reading the text and preparing your explanation.",
    drop: "Drop your document here",
    choose: "or choose an image or PDF from your device",
    upload: "Upload document",
    explanation: "Simple explanation",
    stopVoice: "Stop voice",
    playVoice: "Play voice explanation",
    voiceHint: "Tap the button to hear this same explanation aloud.",
    readable: "Text we could read",
    reviewOriginal: "Review the original too",
    important: "Important details",
    confirm: "Confirm before acting",
    next: "What to do next",
    steps: "steps",
    ask: "Ask about this document",
    textVoice: `Text or voice · answer in ${languageLabel}`,
    askCopy: "Ask one specific question. For example: “Is the due date written here?” or “Mujhe yeh charge samjha dein.”",
    placeholder: "Type your question in Urdu, Roman Urdu, or English…",
    stopRecording: "Stop recording",
    transcribing: "Transcribing…",
    voiceNote: "Voice note",
    thinking: "Thinking…",
    askSamjho: "Ask Samjho",
    answer: `Answer in ${languageLabel}`,
    playAnswer: "Play voice answer",
    overview: "Overview",
    myDocuments: "My documents",
    howWorks: "How it works",
    privacyFirst: "Your privacy comes first",
    privacyNote: "Documents are temporary. Nothing is submitted without your approval.",
    workspace: "Workspace",
    help: "Help",
    liveAi: "Live AI analysis",
    demoAi: "Demo analysis",
    delete: "Delete this document",
    sourceTitle: "Guidance, not an official decision",
    sourceLink: "View source guidance",
    sessionOnly: "This document is only kept for this session",
    askInLanguage: "Ask in your language",
    askInLanguageCopy: "Upload a document, then type or record the exact thing you want to understand.",
    protected: "Protected",
    privacyBuilt: "Built for your privacy",
    privacyBuiltCopy: "Samjho reads only what you share. It does not submit forms or make payments.",
    privacyPromise: "Read our privacy promise",
    recent: "Recent documents",
    seeAll: "See all",
    footer: "Built for everyday clarity in Pakistan",
    privacy: "Privacy",
    version: "ورژن ۰.۳ — براہِ راست عمل",
  };
  async function analyze(selected: File) {
    setFile(selected); setResult(null); setAnswer(""); setNotice(""); setProcessing(true);
    const body = new FormData(); body.append("file", selected); body.append("language", language);
    try {
      const response = await fetch("/api/analyze", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to read document");
      const analyzed = data as Result;
      const documentId = `${Date.now()}-${selected.name}`;
      setResult(analyzed);
      setActiveDocumentId(documentId);
      setUploadedDocs((previous) => [{ id: documentId, name: selected.name, type: analyzed.documentType || "Document", time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }), color: selected.type === "application/pdf" ? "teal" : "blue", mimeType: selected.type, result: analyzed }, ...previous]);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Please try again."); }
    finally { setProcessing(false); }
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) { const selected = event.target.files?.[0]; if (selected) void analyze(selected); }
  function onDrop(event: DragEvent<HTMLDivElement>) { event.preventDefault(); setDragging(false); const selected = event.dataTransfer.files?.[0]; if (selected) void analyze(selected); }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const supportedMimeType = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = supportedMimeType ? new MediaRecorder(stream, { mimeType: supportedMimeType }) : new MediaRecorder(stream);
      const audioType = supportedMimeType || recorder.mimeType || "audio/webm";
      chunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: audioType });
        setTranscribing(true); setNotice("");
        try {
          const extension = audioType.includes("ogg") ? "ogg" : audioType.includes("mp4") ? "mp4" : "webm";
          const body = new FormData(); body.append("audio", blob, `samjho-question.${extension}`);
          const response = await fetch("/api/transcribe", { method: "POST", body });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Transcription failed");
          setQuestion(data.text || "");
          if (data.text && result) await askQuestion(data.text);
        } catch (error) { setNotice(error instanceof Error ? error.message : "Voice note could not be understood."); }
        finally { setTranscribing(false); }
      };
      recorderRef.current = recorder; recorder.start(); setRecording(true);
    } catch { setNotice("Microphone permission is required to record a question."); }
  }

  function stopRecording() { recorderRef.current?.stop(); recorderRef.current = null; setRecording(false); }

  async function askQuestion(text = question) {
    if (!result || !text.trim()) return;
    setAnswerLoading(true); setAnswer("");
    try {
          const response = await fetch("/api/question", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: text, documentText: result.documentText, summary: summaryFor(result, language), language }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Question could not be answered"); setAnswer(data.answer);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Question could not be answered."); }
    finally { setAnswerLoading(false); }
  }

  async function speak(text: string) {
    if (typeof window === "undefined" || !text) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();
    if (!voicesRef.current.length) {
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 700);
        const update = () => {
          voicesRef.current = window.speechSynthesis.getVoices();
          window.clearTimeout(timer);
          window.speechSynthesis.removeEventListener("voiceschanged", update);
          resolve();
        };
        window.speechSynthesis.addEventListener("voiceschanged", update, { once: true });
      });
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = voicesRef.current.length ? voicesRef.current : window.speechSynthesis.getVoices();
    const preferredLanguages = language === "urdu" ? ["ur-PK", "ur-IN", "ur"] : language === "romanUrdu" ? ["en-PK", "en-IN", "en-GB", "en-US"] : ["en-PK", "en-US", "en-GB"];
    const voice = voices.find((item) => preferredLanguages.some((preferred) => item.lang.toLowerCase() === preferred.toLowerCase()))
      || voices.find((item) => preferredLanguages.some((preferred) => item.lang.toLowerCase().startsWith(preferred.toLowerCase().slice(0, 2))));
    if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
    else utterance.lang = language === "urdu" ? "ur-PK" : "en-PK";
    utterance.rate = language === "urdu" ? 0.72 : language === "romanUrdu" ? 0.78 : 0.84;
    utterance.pitch = 1;
    utterance.onstart = () => setSpeaking(true); utterance.onend = () => setSpeaking(false); utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  function clearResult() { window.speechSynthesis?.cancel(); setFile(null); setResult(null); setAnswer(""); setQuestion(""); setNotice(""); if (inputRef.current) inputRef.current.value = ""; }

  function deleteActiveDocument() {
    window.speechSynthesis?.cancel();
    setUploadedDocs((previous) => activeDocumentId ? previous.filter((document) => document.id !== activeDocumentId) : previous);
    setActiveDocumentId(null); setFile(null); setResult(null); setAnswer(""); setQuestion(""); setNotice("");
    if (inputRef.current) inputRef.current.value = "";
  }

  function openDocument(uploaded: UploadedDocument) {
    window.speechSynthesis?.cancel();
    setFile(new File([], uploaded.name, { type: uploaded.mimeType })); setResult(uploaded.result); setActiveDocumentId(uploaded.id); setAnswer(""); setQuestion(""); setNotice("");
    window.setTimeout(() => document.getElementById("result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }

  function openHelp() {
    setHelpOpen(true);
    window.setTimeout(() => document.getElementById("help")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }

  return (
    <main className={`app-shell ${urduMode ? "urdu-interface" : ""}`}>
      <aside className="sidebar">
        <div className="brand-lockup"><div className="brand-mark"><FileText size={19} strokeWidth={2.5} /><span /></div><div><strong>Samjho</strong><b>AI</b><small>{urduMode ? "اگلے قدم واضح" : "Clear next steps"}</small></div></div>
        <nav className="nav-list" aria-label={urduMode ? "مرکزی نیویگیشن" : "Main navigation"}><a className="nav-item active" href="#overview"><span className="nav-icon"><FileCheck2 size={17} /></span>{ui.overview}</a><button className="nav-item nav-button" onClick={() => document.getElementById("documents")?.scrollIntoView({ behavior: "smooth", block: "start" })}><span className="nav-icon"><FileText size={17} /></span>{ui.myDocuments} <em>{uploadedDocs.length}</em></button><button className={`nav-item nav-button ${helpOpen ? "selected" : ""}`} onClick={openHelp}><span className="nav-icon"><HelpCircle size={17} /></span>{ui.howWorks}</button></nav>
        <div className="sidebar-note"><ShieldCheck size={18} /><div><strong>{ui.privacyFirst}</strong><p>{ui.privacyNote}</p></div></div>
        <div className="sidebar-bottom"><div className="avatar">BN</div><div><strong>Bilal Nadeem</strong><span>{urduMode ? "ذاتی ورک اسپیس" : "Personal workspace"}</span></div><ChevronDown size={16} /></div>
      </aside>
      <section className="content-area" id="overview">
        <header className="topbar"><button className="mobile-menu" aria-label={urduMode ? "مینو کھولیں" : "Open menu"}><Menu size={21} /></button><div className="breadcrumb"><span>{ui.workspace}</span><b>/</b><strong>{ui.overview}</strong></div><div className="top-actions"><button className="help-link" onClick={openHelp}><HelpCircle size={16} /> {ui.help}</button><div className="top-avatar">BN</div></div></header>
        <div className="content-wrap">
          <div className="hero-row"><div><p className="eyebrow">{ui.eyebrow}</p><h1>{urduMode ? ui.heading : <>What would you like<br /><span>to understand?</span></>}</h1><p className="hero-copy">{ui.heroCopy}</p></div><div className="language-control"><Languages size={16} /><span>{ui.explainIn}</span><button onClick={() => setLanguageOpen(!languageOpen)}>{languageLabel}<ChevronDown size={15} /></button>{languageOpen && <div className="language-menu">{([["romanUrdu", "Roman Urdu"], ["urdu", "اردو"], ["english", "English"]] as [Language, string][]).map(([key, label]) => <button key={key} onClick={() => { window.speechSynthesis?.cancel(); setSpeaking(false); setLanguage(key); setAnswer(""); setLanguageOpen(false); }}>{label}{language === key && <Check size={14} />}</button>)}</div>}</div></div>
          <div className="workspace-grid">
            <div className="primary-column">
              <div className={`upload-card ${dragging ? "dragging" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop}><div className="upload-orbit"><Upload size={22} /></div><h2>{processing ? ui.reading : file ? file.name : ui.drop}</h2><p>{processing ? ui.preparing : ui.choose}</p>{!processing && <button className="primary-button" onClick={() => inputRef.current?.click()}><Plus size={18} /> {ui.upload}</button>}<input ref={inputRef} type="file" accept="image/*,.pdf,application/pdf" onChange={onFileChange} hidden /><div className="upload-meta"><span><LockKeyhole size={14} /> {urduMode ? "پہلے سے نجی" : "Private by default"}</span><i /><span>{urduMode ? "تصاویر یا پی ڈی ایف" : "Images or PDF"}</span><i /><span>{urduMode ? "۱۰ ایم بی تک" : "Up to 10 MB"}</span></div></div>
              {notice && <div className="notice error"><X size={17} /><span>{notice}</span></div>}
              {result && <div className="result-card" id="result">
                <div className="result-header"><div><div className="result-kicker"><span className="status-dot" /> {result.mode === "live" ? ui.liveAi : ui.demoAi} <span className="confidence">{result.model || "Samjho engine"}</span></div><h2>{result.title}</h2><p>{result.documentType} · {result.originalFileName}</p></div><button className="icon-button" onClick={clearResult} aria-label={ui.delete}><Trash2 size={17} /></button></div>
                <div className="summary-box"><div className="summary-label"><Sparkles size={15} /> {ui.explanation} {urduMode ? "" : `in ${languageLabel}`} <button className="listen-button" onClick={() => speak(summaryFor(result, language))}>{speaking ? <Pause size={13} /> : <Volume2 size={13} />} {speaking ? ui.stopVoice : ui.playVoice}</button></div><p className={language === "urdu" ? "urdu-text" : ""}>{summaryFor(result, language)}</p><small className="voice-hint">{ui.voiceHint}</small></div>
                <div className="result-section"><div className="section-heading"><span>{ui.readable}</span><small>{ui.reviewOriginal}</small></div><div className="extracted-text">{result.documentText || (urduMode ? "کوئی قابلِ مطالعہ متن نہیں ملا۔" : "No readable text was returned.")}</div></div>
                <div className="result-section"><div className="section-heading"><span>{ui.important}</span><small>{ui.confirm}</small></div><div className="details-list">{result.extracted.map((item) => <div className="detail-row" key={item.label}><span>{item.label}</span><strong className={item.status === "review" ? "needs-review" : ""}>{item.value}{item.status === "review" && <small>{urduMode ? "جائزہ" : "Review"}</small>}</strong></div>)}</div></div>
                <div className="result-section"><div className="section-heading"><span>{ui.next}</span><small>{result.checklist.length} {ui.steps}</small></div><ol className="checklist">{result.checklist.map((item, index) => <li key={item}><span>{index + 1}</span><p>{item}</p></li>)}</ol></div>
                <div className="question-box"><div className="section-heading"><span>{ui.ask}</span><small>{ui.textVoice}</small></div><p>{ui.askCopy}</p><div className="question-controls"><textarea value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={ui.placeholder} rows={2} /><div className="question-actions"><button className={`record-button ${recording ? "recording" : ""}`} onClick={recording ? stopRecording : startRecording}>{recording ? <Pause size={16} /> : <Mic size={16} />} {recording ? ui.stopRecording : transcribing ? ui.transcribing : ui.voiceNote}</button><button className="ask-button" onClick={() => void askQuestion()} disabled={answerLoading || !question.trim()}>{answerLoading ? ui.thinking : ui.askSamjho}<ArrowUpRight size={15} /></button></div></div>{answer && <div className="answer-box"><div className="answer-label"><Sparkles size={14} /> {ui.answer} <button className="listen-button" onClick={() => speak(answer)}><Volume2 size={13} /> {ui.playAnswer}</button></div><p className={language === "urdu" ? "urdu-text" : ""}>{answer}</p></div>}</div>
                <div className="source-box"><ShieldCheck size={17} /><div><strong>{ui.sourceTitle}</strong><p>{result.sourceGuidance}</p><a href="#sources">{ui.sourceLink} <ArrowUpRight size={13} /></a></div></div>
                <div className="result-footer"><span><LockKeyhole size={14} /> {ui.sessionOnly}</span><button onClick={deleteActiveDocument}>{urduMode ? "دستاویز حذف کریں" : "Delete document"}</button></div>
              </div>}
            </div>
            <aside className="right-column"><div className="side-card language-card"><div className="side-card-icon yellow"><Languages size={18} /></div><div><h3>{ui.askInLanguage}</h3><p>{ui.askInLanguageCopy}</p></div><span className="mini-arrow">↗</span></div><div className="side-card privacy-card"><div className="privacy-head"><span className="side-card-icon green"><LockKeyhole size={17} /></span><span className="verified-pill"><Check size={12} /> {ui.protected}</span></div><h3>{ui.privacyBuilt}</h3><p>{ui.privacyBuiltCopy}</p><a href="#privacy">{ui.privacyPromise} <ArrowUpRight size={13} /></a></div><div className="recent-card" id="documents"><div className="recent-head"><h3>{ui.recent}</h3><span className="document-count">{uploadedDocs.length}</span></div>{uploadedDocs.length ? uploadedDocs.map((doc) => <button className="recent-item recent-item-button" key={doc.id} onClick={() => openDocument(doc)}><div className={`doc-thumb ${doc.color}`}><FileText size={17} /></div><div><strong>{doc.name}</strong><span>{doc.type} · {doc.time}</span></div><ArrowUpRight size={15} /></button>) : <div className="empty-documents"><FileText size={20} /><p>{urduMode ? "ابھی کوئی دستاویز اپ لوڈ نہیں ہوئی" : "Your uploaded documents will appear here."}</p></div>}</div><div className={`help-card ${helpOpen ? "help-card-open" : ""}`} id="help"><div className="help-card-heading"><span className="side-card-icon green"><HelpCircle size={18} /></span><div><h3>{ui.howWorks}</h3><p>{urduMode ? "سمجھے کو مؤثر طریقے سے استعمال کرنے کے لیے" : "Use Samjho AI in three simple steps"}</p></div></div>{helpOpen && <div className="help-steps"><div><b>01</b><p>{urduMode ? "بل، فارم یا پی ڈی ایف اپ لوڈ کریں۔" : "Upload a bill, form, image, or PDF."}</p></div><div><b>02</b><p>{urduMode ? "اپنی پسند کی زبان منتخب کریں۔" : "Choose Urdu, Roman Urdu, or English."}</p></div><div><b>03</b><p>{urduMode ? "وضاحت سنیں یا سوال پوچھیں۔" : "Read, listen, or ask a question about it."}</p></div></div>}<button className="help-toggle" onClick={() => setHelpOpen((open) => !open)}>{helpOpen ? (urduMode ? "بند کریں" : "Close help") : (urduMode ? "مدد دیکھیں" : "View quick guide")} <ArrowUpRight size={13} /></button></div></aside>
          </div>
          <footer className="page-footer"><span>Samjho AI · {ui.footer}</span><span><a href="#privacy">{ui.privacy}</a><a href="#help">{ui.howWorks}</a><span>{ui.version}</span></span></footer>
        </div>
      </section>
    </main>
  );
}
