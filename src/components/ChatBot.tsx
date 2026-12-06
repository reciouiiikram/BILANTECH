import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import type { FullInterpretation, Sex } from '@/lib/types';
import { generateResponse, suggestedQuestions, type ChatMessage } from '@/lib/chatEngine';

interface Props {
  interpretation: FullInterpretation | null;
  values: Record<string, number>;
  patientName: string;
  patientAge: string;
  patientSex: Sex;
}

export function ChatBot({ interpretation, values, patientName, patientAge, patientSex }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Bonjour ! Je suis l\'assistant d\'orientation clinique de BilanTech. Posez-moi une question sur les résultats d\'analyses, les anomalies, les orientations diagnostiques ou les examens complémentaires.',
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  function handleSend(text?: string) {
    const query = (text ?? input).trim();
    if (!query) return;
    const userMsg: ChatMessage = { role: 'user', content: query, timestamp: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    const response = generateResponse(query, {
      interpretation,
      values,
      patientName,
      patientAge,
      patientSex,
    });
    const botMsg: ChatMessage = { role: 'assistant', content: response, timestamp: Date.now() };
    setTimeout(() => setMessages((prev) => [...prev, botMsg]), 150);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-full bg-teal-600 text-white font-medium shadow-lg hover:bg-teal-700 transition-all hover:scale-105 active:scale-95"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">Assistant clinique</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[calc(100vw-3rem)] sm:w-96 h-[600px] max-h-[calc(100vh-3rem)] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-5">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm leading-none">Assistant clinique</h3>
            <p className="text-xs text-teal-100 mt-0.5">Orientation diagnostique</p>
          </div>
        </div>
        <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/20 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-slate-50">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
              msg.role === 'user' ? 'bg-slate-200' : 'bg-teal-100'
            }`}>
              {msg.role === 'user' ? <User className="w-4 h-4 text-slate-600" /> : <Bot className="w-4 h-4 text-teal-600" />}
            </div>
            <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm leading-relaxed whitespace-pre-line ${
              msg.role === 'user'
                ? 'bg-teal-600 text-white rounded-tr-sm'
                : 'bg-white border border-slate-200 text-slate-700 rounded-tl-sm'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {/* Suggested questions (only at start) */}
        {messages.length <= 1 && (
          <div className="pt-2 space-y-1.5">
            <p className="text-xs text-slate-400 px-1 font-medium">Questions suggérées:</p>
            {suggestedQuestions.slice(0, 5).map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q)}
                className="block w-full text-left px-3 py-2 rounded-lg text-xs text-slate-600 bg-white border border-slate-200 hover:border-teal-300 hover:bg-teal-50 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-slate-200 bg-white">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Posez votre question..."
            rows={1}
            className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 resize-none focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all max-h-24"
            style={{ minHeight: '38px' }}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className="p-2 rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-1.5 text-center">
          Aide à l'orientation. Ne remplace pas un avis médical.
        </p>
      </div>
    </div>
  );
}
