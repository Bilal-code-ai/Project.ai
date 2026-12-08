"use client";

import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, FileCheck2, FileText, HelpCircle, Languages, LockKeyhole, Menu, Mic, Pause, Play, Plus, ShieldCheck, Sparkles, Trash2, Upload, Volume2, X } from "lucide-react";

type Language = "romanUrdu" | "urdu" | "english";
type Summary = string | { romanUrdu?: string; urdu?: string; english?: string };
type Result = { mode: string; model?: string; documentType: string; title: string; confidence?: number; documentText?: string; summary: Summary; extracted: { label: string; value: string; status: string }[]; checklist: string[]; uncertainFields?: string[]; sourceGuidance: string; originalFileName?: string };

const recentDocs = [
  { name: "Electricity bill — Nov 2026", type: "Bill", time: "Today, 10:42 AM", color: "teal" },
  { name: "Domicile application form", type: "Form", time: "Yesterday, 4:18 PM", color: "yellow" },
  { name: "Gas bill — Oct 2026", type: "Bill", time: "05 Dec 2026", color: "blue" },
];

function summaryFor(result: Result, language: Language) {
  if (typeof result.summary === "string") return result.summary;
  return result.summary[language] || result.summary.romanUrdu || result.summary.english || "No explanation was returned.";
}

export default function Home() {
  const inputRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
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
  const languageLabel = language === "romanUrdu" ? "Roman Urdu" : language === "urdu" ? "اردو" : "English";

  async function analyze(selected: File) {
    setFile(selected); setResult(null); setAnswer(""); setNotice(""); setProcessing(true);
    const body = new FormData(); body.append("file", selected); body.append("language", language);
    try {
      const response = await fetch("/api/analyze", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to read document");
      setResult(data);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Please try again."); }
    finally { setProcessing(false); }
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) { const selected = event.target.files?.[0]; if (selected) void analyze(selected); }
  function onDrop(event: DragEvent<HTMLDivElement>) { event.preventDefault(); setDragging(false); const selected = event.dataTransfer.files?.[0]; if (selected) void analyze(selected); }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      chunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setTranscribing(true); setNotice("");
        try {
          const body = new FormData(); body.append("audio", blob, "samjho-question.webm");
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

  function speak(text: string) {
    if (typeof window === "undefined" || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "urdu" ? "ur-PK" : "en-PK";
    utterance.rate = 0.86; utterance.onstart = () => setSpeaking(true); utterance.onend = () => setSpeaking(false); utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  function clearResult() { window.speechSynthesis?.cancel(); setFile(null); setResult(null); setAnswer(""); setQuestion(""); setNotice(""); if (inputRef.current) inputRef.current.value = ""; }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup"><div className="brand-mark"><FileText size={19} strokeWidth={2.5} /><span /></div><div><strong>Samjho</strong><b>AI</b><small>Clear next steps</small></div></div>
        <nav className="nav-list" aria-label="Main navigation"><a className="nav-item active" href="#overview"><span className="nav-icon"><FileCheck2 size={17} /></span>Overview</a><a className="nav-item" href="#documents"><span className="nav-icon"><FileText size={17} /></span>My documents <em>3</em></a><a className="nav-item" href="#help"><span className="nav-icon"><HelpCircle size={17} /></span>How it works</a></nav>
        <div className="sidebar-note"><ShieldCheck size={18} /><div><strong>Your privacy comes first</strong><p>Documents are temporary. Nothing is submitted without your approval.</p></div></div>
        <div className="sidebar-bottom"><div className="avatar">BN</div><div><strong>Bilal Nadeem</strong><span>Personal workspace</span></div><ChevronDown size={16} /></div>
      </aside>
      <section className="content-area" id="overview">
        <header className="topbar"><button className="mobile-menu" aria-label="Open menu"><Menu size={21} /></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>Overview</strong></div><div className="top-actions"><button className="help-link"><HelpCircle size={16} /> Help</button><div className="top-avatar">BN</div></div></header>
        <div className="content-wrap">
          <div className="hero-row"><div><p className="eyebrow">DOCUMENTS, EXPLAINED</p><h1>What would you like<br /><span>to understand?</span></h1><p className="hero-copy">Upload any bill, form, or official document. Samjho reads the text, explains it in simple language, and answers your specific questions by text or voice.</p></div><div className="language-control"><Languages size={16} /><span>Explain in</span><button onClick={() => setLanguageOpen(!languageOpen)}>{languageLabel}<ChevronDown size={15} /></button>{languageOpen && <div className="language-menu">{([["romanUrdu", "Roman Urdu"], ["urdu", "اردو"], ["english", "English"]] as [Language, string][]).map(([key, label]) => <button key={key} onClick={() => { window.speechSynthesis?.cancel(); setSpeaking(false); setLanguage(key); setAnswer(""); setLanguageOpen(false); }}>{label}{language === key && <Check size={14} />}</button>)}</div>}</div></div>
          <div className="workspace-grid">
            <div className="primary-column">
              <div className={`upload-card ${dragging ? "dragging" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop}><div className="upload-orbit"><Upload size={22} /></div><h2>{processing ? "Reading your document…" : file ? file.name : "Drop your document here"}</h2><p>{processing ? "We’re reading the text and preparing your explanation." : "or choose an image or PDF from your device"}</p>{!processing && <button className="primary-button" onClick={() => inputRef.current?.click()}><Plus size={18} /> Upload document</button>}<input ref={inputRef} type="file" accept="image/*,.pdf,application/pdf" onChange={onFileChange} hidden /><div className="upload-meta"><span><LockKeyhole size={14} /> Private by default</span><i /><span>Images or PDF</span><i /><span>Up to 10 MB</span></div></div>
              {notice && <div className="notice error"><X size={17} /><span>{notice}</span></div>}
              {result && <div className="result-card" id="result">
                <div className="result-header"><div><div className="result-kicker"><span className="status-dot" /> {result.mode === "live" ? "Live AI analysis" : "Demo analysis"} <span className="confidence">{result.model || "Samjho engine"}</span></div><h2>{result.title}</h2><p>{result.documentType} · {result.originalFileName}</p></div><button className="icon-button" onClick={clearResult} aria-label="Delete this document"><Trash2 size={17} /></button></div>
                <div className="summary-box"><div className="summary-label"><Sparkles size={15} /> Simple explanation in {languageLabel} <button className="listen-button" onClick={() => speak(summaryFor(result, language))}>{speaking ? <Pause size={13} /> : <Volume2 size={13} />} {speaking ? "Stop voice" : "Play voice explanation"}</button></div><p className={language === "urdu" ? "urdu-text" : ""}>{summaryFor(result, language)}</p><small className="voice-hint">Tap the button to hear this same explanation aloud.</small></div>
                <div className="result-section"><div className="section-heading"><span>Text we could read</span><small>Review the original too</small></div><div className="extracted-text">{result.documentText || "No readable text was returned."}</div></div>
                <div className="result-section"><div className="section-heading"><span>Important details</span><small>Confirm before acting</small></div><div className="details-list">{result.extracted.map((item) => <div className="detail-row" key={item.label}><span>{item.label}</span><strong className={item.status === "review" ? "needs-review" : ""}>{item.value}{item.status === "review" && <small> Review</small>}</strong></div>)}</div></div>
                <div className="result-section"><div className="section-heading"><span>What to do next</span><small>{result.checklist.length} steps</small></div><ol className="checklist">{result.checklist.map((item, index) => <li key={item}><span>{index + 1}</span><p>{item}</p></li>)}</ol></div>
                <div className="question-box"><div className="section-heading"><span>Ask about this document</span><small>Text or voice · answer in {languageLabel}</small></div><p>Ask one specific question. For example: “Is the due date written here?” or “Mujhe yeh charge samjha dein.”</p><div className="question-controls"><textarea value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Type your question in Urdu, Roman Urdu, or English…" rows={2} /><div className="question-actions"><button className={`record-button ${recording ? "recording" : ""}`} onClick={recording ? stopRecording : startRecording}>{recording ? <Pause size={16} /> : <Mic size={16} />} {recording ? "Stop recording" : transcribing ? "Transcribing…" : "Voice note"}</button><button className="ask-button" onClick={() => void askQuestion()} disabled={answerLoading || !question.trim()}>{answerLoading ? "Thinking…" : "Ask Samjho"}<ArrowUpRight size={15} /></button></div></div>{answer && <div className="answer-box"><div className="answer-label"><Sparkles size={14} /> Answer in {languageLabel} <button className="listen-button" onClick={() => speak(answer)}><Volume2 size={13} /> Play voice answer</button></div><p className={language === "urdu" ? "urdu-text" : ""}>{answer}</p></div>}</div>
                <div className="source-box"><ShieldCheck size={17} /><div><strong>Guidance, not an official decision</strong><p>{result.sourceGuidance}</p><a href="#sources">View source guidance <ArrowUpRight size={13} /></a></div></div>
                <div className="result-footer"><span><LockKeyhole size={14} /> This document is only kept for this session</span><button onClick={clearResult}>Delete document</button></div>
              </div>}
            </div>
            <aside className="right-column"><div className="side-card language-card"><div className="side-card-icon yellow"><Languages size={18} /></div><div><h3>Ask in your language</h3><p>Upload a document, then type or record the exact thing you want to understand.</p></div><span className="mini-arrow">↗</span></div><div className="side-card privacy-card"><div className="privacy-head"><span className="side-card-icon green"><LockKeyhole size={17} /></span><span className="verified-pill"><Check size={12} /> Protected</span></div><h3>Built for your privacy</h3><p>Samjho reads only what you share. It does not submit forms or make payments.</p><a href="#privacy">Read our privacy promise <ArrowUpRight size={13} /></a></div><div className="recent-card" id="documents"><div className="recent-head"><h3>Recent documents</h3><button>See all <ArrowUpRight size={13} /></button></div>{recentDocs.map((doc) => <div className="recent-item" key={doc.name}><div className={`doc-thumb ${doc.color}`}><FileText size={17} /></div><div><strong>{doc.name}</strong><span>{doc.type} · {doc.time}</span></div><button aria-label={`Open ${doc.name}`}><ArrowUpRight size={15} /></button></div>)}</div></aside>
          </div>
          <footer className="page-footer"><span>Samjho AI · Built for everyday clarity in Pakistan</span><span><a href="#privacy">Privacy</a><a href="#help">How it works</a><span>v0.2 live-flow</span></span></footer>
        </div>
      </section>
    </main>
  );
}
