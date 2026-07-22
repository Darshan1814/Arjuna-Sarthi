"use client";
import React, { useState } from 'react';
import FridayOrb from '../../../components/friday/FridayOrb';
import ClapListener from '../../../components/friday/ClapListener';

export default function FridayPage() {
  const [language, setLanguage] = useState<'en' | 'hi' | 'te'>('en');
  const [transcript, setTranscript] = useState<Array<{ sender: 'user' | 'friday'; text: string }>>([
    { sender: 'friday', text: "Systems online. I am Friday, your ambient plant safety officer. How can I assist zero-harm operations today?" }
  ]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSend = async (userUtterance?: string) => {
    const textToSend = userUtterance || inputText;
    if (!textToSend.trim()) return;

    setTranscript((prev) => [...prev, { sender: 'user', text: textToSend }]);
    if (!userUtterance) setInputText('');
    setIsProcessing(true);

    try {
      const res = await fetch('/api/friday', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: textToSend,
          context: {
            currentPage: 'friday',
            language,
            userId: '11111111-1111-1111-1111-111111111111',
          },
        }),
      });

      const data = await res.json();
      setTranscript((prev) => [...prev, { sender: 'friday', text: data.reply || 'I am watching the plant risk orb.' }]);
      
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(data.reply);
        utterance.lang = language === 'hi' ? 'hi-IN' : language === 'te' ? 'te-IN' : 'en-IN';
        window.speechSynthesis.speak(utterance);
      }
    } catch (err) {
      setTranscript((prev) => [...prev, { sender: 'friday', text: 'Apologies, my neural connection to Groq was interrupted.' }]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto flex flex-col items-center min-h-[calc(100vh-4rem)]">
      <ClapListener onClap={() => handleSend("Friday, status update on high risk zones")} />

      <div className="w-full flex justify-between items-center border-b pb-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-teal-400 to-amber-500 bg-clip-text text-transparent">
            Friday Voice Assistant
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">Living Ambient Plant Safety Officer</p>
        </div>

        <div className="flex items-center gap-1 bg-muted p-1 rounded-lg border text-xs font-bold">
          <button
            onClick={() => setLanguage('en')}
            className={`px-3 py-1.5 rounded-md transition-all ${language === 'en' ? 'bg-teal-500 text-white shadow-sm' : 'text-muted-foreground'}`}
          >
            EN (English)
          </button>
          <button
            onClick={() => setLanguage('hi')}
            className={`px-3 py-1.5 rounded-md transition-all ${language === 'hi' ? 'bg-teal-500 text-white shadow-sm' : 'text-muted-foreground'}`}
          >
            HI (हिंदी)
          </button>
          <button
            onClick={() => setLanguage('te')}
            className={`px-3 py-1.5 rounded-md transition-all ${language === 'te' ? 'bg-teal-500 text-white shadow-sm' : 'text-muted-foreground'}`}
          >
            TE (తెలుగు)
          </button>
        </div>
      </div>

      <div className="my-6 flex flex-col items-center space-y-4">
        <FridayOrb size="large" />
        <p className="text-xs text-muted-foreground font-mono animate-pulse">
          {isProcessing ? '⚡ GROQ REASONING IN PROGRESS...' : '👂 LISTENING FOR CLAP OR VOICE COMMAND'}
        </p>
      </div>

      <div className="w-full flex-1 max-h-[350px] overflow-y-auto space-y-3 p-4 rounded-xl border bg-card shadow-inner">
        {transcript.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-teal-600 text-white rounded-br-none'
                  : 'bg-muted/80 text-foreground border rounded-bl-none'
              }`}
            >
              <div className="text-[10px] font-bold opacity-60 uppercase mb-1">{msg.sender === 'user' ? 'Safety Officer' : 'Friday'}</div>
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      <div className="w-full flex gap-3">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Speak or type to Friday (e.g. 'What is the risk score in Coke Oven?')"
          className="flex-1 p-3.5 rounded-xl border bg-background text-sm font-medium"
        />
        <button
          onClick={() => handleSend()}
          disabled={isProcessing}
          className="px-8 py-3.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl shadow-lg transition-colors text-sm"
        >
          Send
        </button>
      </div>
    </div>
  );
}
