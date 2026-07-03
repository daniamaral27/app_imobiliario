import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Sparkles, User, HelpCircle, RefreshCw, AlertCircle } from "lucide-react";
import { ChatMessage } from "../types";

export default function AiAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "Olá! Sou o **Corretor Terê**, seu assistente imobiliário inteligente de Teresópolis. 🌲🏔️\n\nEstou pronto para ajudar você a encontrar o lar perfeito na serra! Pergunte-me sobre bairros, clima, médias de preços ou peça recomendações baseadas no que você procura (ex: *'Procuro uma casa de 3 quartos com lareira no Alto até R$ 800 mil'*). Como posso ajudar você hoje?",
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const suggestions = [
    "Quais as vantagens de morar na Granja Comary?",
    "Busco casa com piscina e lareira em Albuquerque até R$ 1.5M",
    "Qual o valor médio por m² em Agriões e no Alto?",
    "Como funciona o clima de Teresópolis ao longo do ano?",
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: messages.map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Não foi possível obter resposta do Corretor Terê no momento.");
      }

      const data = await response.json();
      const modelMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: "model",
        text: data.reply || "Desculpe, não consegui formular uma resposta.",
        timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erro de conexão com o assistente.");
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "model",
        text: "Histórico limpo! Como posso ajudar você a encontrar o imóvel ideal em Teresópolis agora?",
        timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setError(null);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-xs flex flex-col h-[650px]" id="ai-broker-panel">
      {/* Panel Header */}
      <div className="bg-slate-900 p-4 md:p-5 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center border border-emerald-500/30">
            <Sparkles className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-sans font-bold text-sm">Corretor Terê</h3>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <p className="text-[10px] text-slate-400">Consultor Imobiliário Virtual IA</p>
          </div>
        </div>

        <button
          onClick={clearChat}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-xs flex items-center gap-1 cursor-pointer"
          title="Reiniciar conversa"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reiniciar</span>
        </button>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50/50 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold ${
                msg.role === "user" ? "bg-slate-800 text-white" : "bg-emerald-800 text-white"
              }`}
            >
              {msg.role === "user" ? <User className="w-4 h-4" /> : "T"}
            </div>

            {/* Bubble body */}
            <div className="space-y-1">
              <div
                className={`p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap shadow-xs border ${
                  msg.role === "user"
                    ? "bg-slate-900 border-slate-900 text-white rounded-tr-none"
                    : "bg-white border-slate-100 text-slate-800 rounded-tl-none"
                }`}
              >
                {/* Render basic custom bold markdown formatting */}
                {msg.text.split("**").map((chunk, idx) => {
                  if (idx % 2 === 1) {
                    return <strong key={idx} className="font-bold text-emerald-800 dark:text-emerald-400">{chunk}</strong>;
                  }
                  return chunk;
                })}
              </div>
              <span className={`block text-[9px] text-slate-400 ${msg.role === "user" ? "text-right" : "text-left"}`}>
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 max-w-[85%] mr-auto items-center">
            <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center bg-emerald-800 text-white text-xs font-bold">
              T
            </div>
            <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-xs flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce delay-100"></span>
              <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce delay-200"></span>
              <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce delay-300"></span>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-rose-50 border border-rose-100 text-rose-800 p-3.5 rounded-2xl text-xs flex items-start gap-2.5 max-w-md mx-auto shadow-xs">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
            <div>
              <span className="font-bold">Ocorreu um problema:</span> {error}
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggestion Quick Chips */}
      {messages.length <= 1 && (
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Perguntas Frequentes</span>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((sug, sIdx) => (
              <button
                key={sIdx}
                onClick={() => handleSendMessage(sug)}
                className="text-[11px] bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 py-1.5 px-3 rounded-full transition-all cursor-pointer text-left"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form Footer */}
      <div className="p-3 bg-white border-t border-slate-100">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputValue);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Digite sua dúvida sobre imóveis ou bairros em Teresópolis..."
            className="flex-1 bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-2xl py-3 px-4 text-xs outline-hidden text-slate-900"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || loading}
            className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-950 text-white disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer shrink-0"
            aria-label="Enviar mensagem"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
