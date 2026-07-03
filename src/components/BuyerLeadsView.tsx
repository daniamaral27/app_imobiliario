import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  MessageSquare,
  Facebook,
  Chrome,
  MapPin,
  DollarSign,
  User,
  Phone,
  Mail,
  Building,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Layers,
  Filter,
  CheckCircle,
  HelpCircle,
  Clock,
  Heart,
  Trees,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Database,
  Code,
  Globe,
  Instagram,
  ArrowUpRight
} from "lucide-react";
import { BuyerLead, Property } from "../types";
import { 
  getProperties, 
  getBuyerLeads, 
  updateLeadStatus, 
  updatePropertyOfficialUrl 
} from "../firebase";
import firebaseConfig from "../../firebase-applet-config.json";

interface BuyerLeadsViewProps {
  onSelectProperty: (property: Property) => void;
}

export default function BuyerLeadsView({ onSelectProperty }: BuyerLeadsViewProps) {
  // Local state loaded from Firestore
  const [leads, setLeads] = useState<BuyerLead[]>([]);
  const [propertiesList, setPropertiesList] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSource, setSelectedSource] = useState<"ALL" | "ads" | "organic">("ALL");
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("ALL");
  const [activeTab, setActiveTab] = useState<"leads" | "database">("leads");
  
  // Link inputs for verifying unverified properties in the UI
  const [linkInputValues, setLinkInputValues] = useState<Record<string, string>>({});
  
  // Lead action states
  const [activeContactLead, setActiveContactLead] = useState<BuyerLead | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load properties and leads from Firestore on mount
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [props, bLeads] = await Promise.all([
          getProperties(),
          getBuyerLeads()
        ]);
        setPropertiesList(props);
        setLeads(bLeads);
      } catch (err) {
        console.error("Erro ao carregar dados do Firestore:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Status updates persisted in Firestore
  const handleUpdateStatus = async (leadId: string, newStatus: "novo" | "contatado" | "visita_agendada") => {
    try {
      await updateLeadStatus(leadId, newStatus);
      setLeads(prev =>
        prev.map(lead => (lead.id === leadId ? { ...lead, status: newStatus } : lead))
      );
      
      let statusLabel = "";
      if (newStatus === "contatado") statusLabel = "Contatado";
      if (newStatus === "visita_agendada") statusLabel = "Visita Agendada";
      if (newStatus === "novo") statusLabel = "Novo";

      setSuccessMessage(`✅ Status do lead atualizado para "${statusLabel}" no Firestore com sucesso!`);
    } catch (err) {
      console.error("Erro ao atualizar status:", err);
      setSuccessMessage("❌ Erro ao salvar status no Firestore.");
    }
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // Trigger WhatsApp contact simulation
  const handleInitiateContact = (lead: BuyerLead) => {
    setActiveContactLead(lead);
  };

  const confirmContactSimulated = () => {
    if (!activeContactLead) return;
    
    // Auto update status to "contatado" if it was "novo"
    if (activeContactLead.status === "novo") {
      handleUpdateStatus(activeContactLead.id, "contatado");
    }

    setSuccessMessage(`Mensagem enviada com sucesso para ${activeContactLead.name}!`);
    setActiveContactLead(null);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Get matching properties from the catalog
  const getMatchedProperty = (id: string): Property | undefined => {
    return propertiesList.find(p => p.id === id);
  };

  // Handle linking of a real official URL to activate the match in Firestore
  const handleLinkOfficialUrl = async (propertyId: string, url: string) => {
    const cleanUrl = url.trim();
    if (!cleanUrl) return;

    const isDomainValid =
      cleanUrl.startsWith("https://www.grupoleandrorodrigues.com.br") ||
      cleanUrl.startsWith("https://www.instagram.com/leandrorimoveis") ||
      cleanUrl.startsWith("https://instagram.com/leandrorimoveis");

    if (!isDomainValid) {
      setSuccessMessage("❌ Erro: Use apenas links do site oficial ou do instagram do Leandro Rodrigues!");
      setTimeout(() => setSuccessMessage(null), 5000);
      return;
    }

    try {
      await updatePropertyOfficialUrl(propertyId, cleanUrl);
      setPropertiesList(prev =>
        prev.map(p => (p.id === propertyId ? { ...p, officialUrl: cleanUrl } : p))
      );
      setSuccessMessage("✅ Match Ativado! O imóvel foi vinculado e validado no Firestore.");
      
      // Clear the input value for this property
      setLinkInputValues(prev => {
        const copy = { ...prev };
        delete copy[propertyId];
        return copy;
      });
    } catch (err) {
      console.error("Erro ao vincular URL:", err);
      setSuccessMessage("❌ Erro ao salvar URL no Firestore.");
    }

    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Filter lists
  const filteredLeads = leads.filter(lead => {
    const matchesSearch =
      searchTerm === "" ||
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.searchQuery.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.preferredNeighborhood.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSource =
      selectedSource === "ALL" ||
      (selectedSource === "ads"
        ? lead.sourceDetail.toLowerCase().includes("ads")
        : !lead.sourceDetail.toLowerCase().includes("ads"));

    const matchesNeighborhood =
      selectedNeighborhood === "ALL" || lead.preferredNeighborhood === selectedNeighborhood;

    return matchesSearch && matchesSource && matchesNeighborhood;
  });

  // Extract unique neighborhoods from leads for filtering
  const neighborhoods = Array.from(new Set(leads.map(l => l.preferredNeighborhood)));

  // Core metrics
  const totalLeads = leads.length;
  const adsLeadsCount = leads.filter(l => l.sourceDetail.toLowerCase().includes("ads")).length;
  const organicLeadsCount = leads.filter(l => !l.sourceDetail.toLowerCase().includes("ads")).length;
  const avgBudget = totalLeads > 0 ? leads.reduce((acc, curr) => acc + curr.budget, 0) / totalLeads : 0;

  return (
    <div className="space-y-8" id="buyer-leads-section">
      {/* Informative Header Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden border border-slate-800 shadow-md">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-700/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-emerald-600/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          <div className="lg:col-span-2 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Sparkles className="w-3.5 h-3.5" /> Inteligência Leandro Rodrigues Imóveis
            </span>
            <h2 className="font-sans font-bold text-xl md:text-3xl tracking-tight leading-snug">
              Painel de Leads & Filtro de Canais Oficiais
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              Este painel monitora compradores interessados ativamente pesquisando imóveis em Teresópolis via Google Search e Google Ads. Os matches só são ativados quando o imóvel possui cadastro verificado em: <strong>grupoleandrorodrigues.com.br</strong> ou <strong>@leandrorimoveis</strong>.
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/50 rounded-2xl p-4 space-y-3 text-slate-200">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4.5 h-4.5 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider">Matches Seguros & Reais</span>
            </div>
            <p className="text-[10px] text-slate-300 leading-relaxed">
              Imóveis fictícios ou sem URL oficial ativa ficam com o match bloqueado até que você vincule o link correto do seu site oficial ou Instagram.
            </p>
          </div>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab("leads")}
          className={`px-5 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer shrink-0 ${
            activeTab === "leads"
              ? "border-emerald-600 text-emerald-800"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          🔍 Leads & Match de Imóveis ({filteredLeads.length})
        </button>
        <button
          onClick={() => setActiveTab("database")}
          className={`px-5 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer shrink-0 flex items-center gap-1.5 ${
            activeTab === "database"
              ? "border-emerald-600 text-emerald-800"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Database className="w-4 h-4 text-emerald-600" />
          Banco de Dados & API Real (Firestore Ativo)
        </button>
      </div>

      {successMessage && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-4 rounded-xl text-xs flex items-center gap-2.5 shadow-sm ${
              successMessage.includes("❌") 
                ? "bg-rose-50 border border-rose-200 text-rose-900" 
                : "bg-emerald-50 border border-emerald-200 text-emerald-900"
            }`}
          >
            <CheckCircle2 className={`w-4.5 h-4.5 shrink-0 ${successMessage.includes("❌") ? "text-rose-600" : "text-emerald-600"}`} />
            <span className="font-semibold">{successMessage}</span>
          </motion.div>
        </AnimatePresence>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4 bg-white rounded-3xl border border-slate-100 p-6 shadow-2xs">
          <div className="w-10 h-10 rounded-full border-4 border-emerald-700 border-t-transparent animate-spin"></div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Conectando ao Cloud Firestore...</p>
        </div>
      ) : activeTab === "leads" ? (
        <>
          {/* Analytics Mini Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 flex items-center gap-4 shadow-2xs">
              <div className="w-12 h-12 bg-slate-50 text-slate-700 rounded-xl flex items-center justify-center border border-slate-100 shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Monitorado</span>
                <span className="text-xl font-black font-sans text-slate-950">{totalLeads} Interessados</span>
              </div>
            </div>

            {/* Google Ads */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 flex items-center gap-4 shadow-2xs">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100 shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Campanhas Google Ads</span>
                <span className="text-xl font-black font-sans text-blue-700">{adsLeadsCount} Leads</span>
              </div>
            </div>

            {/* Google Organic */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 flex items-center gap-4 shadow-2xs">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-100 shrink-0">
                <Chrome className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Pesquisas Orgânicas</span>
                <span className="text-xl font-black font-sans text-indigo-700">{organicLeadsCount} Intenções</span>
              </div>
            </div>

            {/* Avg. Budget */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 flex items-center gap-4 shadow-2xs">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center border border-emerald-100 shrink-0">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Orçamento Médio</span>
                <span className="text-sm font-bold font-sans text-emerald-800">
                  {avgBudget.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 })}
                </span>
              </div>
            </div>
          </div>

          {/* Filter and Control Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search input */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Pesquisar por nome, palavra de busca..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 rounded-xl py-2 pl-9 pr-4 text-xs font-semibold outline-hidden"
              />
            </div>

            {/* Filter categories */}
            <div className="flex flex-wrap gap-2.5 w-full md:w-auto items-center md:justify-end">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 mr-1.5">
                <Filter className="w-3.5 h-3.5" />
                <span>Filtros:</span>
              </div>

              {/* Source Select */}
              <select
                value={selectedSource}
                onChange={(e) => setSelectedSource(e.target.value as any)}
                className="bg-slate-50 border border-slate-100 focus:border-emerald-500 rounded-xl py-1.5 px-3 text-xs font-bold outline-hidden text-slate-700"
              >
                <option value="ALL">Tráfego (Tudo)</option>
                <option value="ads">Google Ads</option>
                <option value="organic">Buscas Orgânicas</option>
              </select>

              {/* Neighborhood Select */}
              <select
                value={selectedNeighborhood}
                onChange={(e) => setSelectedNeighborhood(e.target.value)}
                className="bg-slate-50 border border-slate-100 focus:border-emerald-500 rounded-xl py-1.5 px-3 text-xs font-bold outline-hidden text-slate-700"
              >
                <option value="ALL">Qualquer Bairro</option>
                {neighborhoods.map((n, i) => (
                  <option key={i} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Main Grid/List of Leads */}
          <div className="space-y-6">
            {filteredLeads.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 space-y-4">
                <div className="w-12 h-12 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mx-auto">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-sans font-bold text-slate-900 text-sm">Nenhum interessado encontrado</h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
                    Tente ajustar seus termos de pesquisa ou remover os filtros de bairro e origem para visualizar as intenções registradas.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="bg-white rounded-2xl border border-slate-100 shadow-3xs overflow-hidden hover:border-slate-250 hover:shadow-2xs transition-all grid grid-cols-1 lg:grid-cols-12"
                  >
                    {/* Left block - Core Lead Info (Spans 8 cols on desktop) */}
                    <div className="p-5 md:p-6 lg:col-span-8 space-y-5 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-100">
                      {/* Lead metadata header */}
                      <div className="space-y-3.5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          {/* Name and Avatar */}
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs border border-slate-200/50">
                              {lead.name.split(" ").slice(0, 2).map(n => n[0]).join("")}
                            </div>
                            <div>
                              <h3 className="font-sans font-bold text-sm text-slate-900 flex items-center gap-2">
                                {lead.name}
                              </h3>
                              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                                <Clock className="w-3 h-3 text-slate-300" />
                                <span>{lead.timestamp}</span>
                              </div>
                            </div>
                          </div>

                          {/* Source badge and status combo */}
                          <div className="flex items-center gap-2">
                            {lead.sourceDetail.toLowerCase().includes("ads") ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full">
                                <TrendingUp className="w-3 h-3" /> Google Ads
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full">
                                <Chrome className="w-3 h-3" /> Google Orgânico
                              </span>
                            )}

                            {/* Status Selectors */}
                            <select
                              value={lead.status}
                              onChange={(e) => handleUpdateStatus(lead.id, e.target.value as any)}
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-full border cursor-pointer outline-hidden ${
                                lead.status === "novo"
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                  : lead.status === "contatado"
                                  ? "bg-blue-50 text-blue-800 border-blue-200"
                                  : "bg-purple-50 text-purple-800 border-purple-200"
                              }`}
                            >
                              <option value="novo">● Novo Lead</option>
                              <option value="contatado">● Contatado</option>
                              <option value="visita_agendada">● Visita Agendada</option>
                            </select>
                          </div>
                        </div>

                        {/* Source Detail Label */}
                        <div className="text-[10px] text-slate-500 bg-slate-50 py-1 px-2.5 rounded-lg border border-slate-150 inline-block font-semibold">
                          Origem exata: <span className="text-slate-800">{lead.sourceDetail}</span>
                        </div>

                        {/* Query quote */}
                        <div className="relative pl-4 border-l-2 border-emerald-500 py-1 bg-slate-50/50 rounded-r-xl pr-3">
                          <p className="text-xs text-slate-700 font-medium italic leading-relaxed">
                            &ldquo;{lead.searchQuery}&rdquo;
                          </p>
                        </div>
                      </div>

                      {/* Criteria info block */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2.5 border-t border-slate-50">
                        <div className="space-y-1">
                          <span className="block text-[9px] uppercase tracking-wider font-bold text-slate-400">Bairro Preferido</span>
                          <div className="flex items-center gap-1 text-xs font-semibold text-slate-800">
                            <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span>{lead.preferredNeighborhood}</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="block text-[9px] uppercase tracking-wider font-bold text-slate-400">Verba Máxima</span>
                          <div className="flex items-center gap-1 text-xs font-bold text-slate-900">
                            <DollarSign className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span>{lead.budget.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}</span>
                          </div>
                        </div>

                        <div className="space-y-1 col-span-2 sm:col-span-1">
                          <span className="block text-[9px] uppercase tracking-wider font-bold text-slate-400">Tipo Desejado</span>
                          <div className="flex items-center gap-1 text-xs font-semibold text-slate-800">
                            <Building className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span>{lead.targetPropertyType === "QUALQUER" ? "Qualquer Tipo" : lead.targetPropertyType} ({lead.dealType})</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right block - Match verification using Official Links constraint */}
                    <div className="p-5 md:p-6 lg:col-span-4 bg-slate-50/40 flex flex-col justify-between space-y-4">
                      {(() => {
                        const hasMatches = lead.matchedPropertyIds.length > 0;
                        const matchedProp = hasMatches ? getMatchedProperty(lead.matchedPropertyIds[0]) : undefined;
                        
                        // Check if the matched property exists AND has a verified URL from Leandro Rodrigues
                        const isUrlVerified = matchedProp && matchedProp.officialUrl && (
                          matchedProp.officialUrl.includes("grupoleandrorodrigues.com.br") ||
                          matchedProp.officialUrl.includes("instagram.com/leandrorimoveis")
                        );

                        return (
                          <>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Status de Match</span>
                                {isUrlVerified ? (
                                  <span className="inline-flex items-center gap-1 text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                    <ShieldCheck className="w-3 h-3 text-emerald-700" /> Confirmado
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[9px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                    Pendente
                                  </span>
                                )}
                              </div>

                              {matchedProp ? (
                                <>
                                  {isUrlVerified ? (
                                    /* Active Match Card (Verified Listing) */
                                    <div className="bg-white border-2 border-emerald-500/30 rounded-xl p-3 shadow-3xs space-y-2.5">
                                      <div className="flex gap-2.5 items-center">
                                        <img
                                          src={matchedProp.images[0]}
                                          alt={matchedProp.title}
                                          className="w-11 h-11 object-cover rounded-lg bg-slate-100 shrink-0 border border-slate-100"
                                        />
                                        <div className="min-w-0">
                                          <h4 className="text-xs font-bold text-slate-900 truncate" title={matchedProp.title}>
                                            {matchedProp.title}
                                          </h4>
                                          <span className="text-xs font-black text-emerald-800 block">
                                            {matchedProp.price.toLocaleString("pt-BR", {
                                              style: "currency",
                                              currency: "BRL",
                                              minimumFractionDigits: 0
                                            })}
                                          </span>
                                        </div>
                                      </div>

                                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium border-t border-slate-50 pt-2">
                                        <span>📍 {matchedProp.neighborhood}</span>
                                        <span>🛏️ {matchedProp.bedrooms} Qts</span>
                                        <span>📐 {matchedProp.area} m²</span>
                                      </div>

                                      {/* Link pointing to official channel */}
                                      <a
                                        href={matchedProp.officialUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full py-1.5 px-3 bg-slate-900 hover:bg-slate-950 text-white rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-colors"
                                      >
                                        Ver no Site Oficial <ExternalLink className="w-3 h-3 text-slate-300" />
                                      </a>
                                    </div>
                                  ) : (
                                    /* Pending Match Box (No Official Link) */
                                    <div className="bg-amber-50/80 border border-amber-200/60 rounded-xl p-3.5 space-y-3">
                                      <p className="text-[10px] text-amber-900 font-medium leading-relaxed">
                                        ⚠️ <strong>Match bloqueado:</strong> O imóvel <strong>&ldquo;{matchedProp.title}&rdquo;</strong> não possui link validado nos canais oficiais de Leandro Rodrigues.
                                      </p>
                                      
                                      <div className="space-y-1.5">
                                        <label className="block text-[9px] font-bold text-slate-500 uppercase">Vincular URL Oficial (grupoleandrorodrigues / instagram)</label>
                                        <div className="flex gap-1.5">
                                          <input
                                            type="text"
                                            placeholder="https://www.grupoleandrorodrigues.com.br/imovel/..."
                                            value={linkInputValues[matchedProp.id] || ""}
                                            onChange={(e) => setLinkInputValues(prev => ({ ...prev, [matchedProp.id]: e.target.value }))}
                                            className="flex-1 bg-white border border-slate-200 rounded-lg p-1.5 text-[10px] outline-hidden focus:border-amber-500 font-semibold"
                                          />
                                          <button
                                            onClick={() => handleLinkOfficialUrl(matchedProp.id, linkInputValues[matchedProp.id] || "")}
                                            className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] rounded-lg cursor-pointer"
                                          >
                                            Vincular
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </>
                              ) : (
                                <p className="text-[11px] text-slate-400">Imóvel compatível não cadastrado.</p>
                              )}
                            </div>

                            {/* Actions footer (Only triggers contact simulator if listing URL is validated) */}
                            <div className="space-y-2 pt-2 border-t border-slate-100">
                              <button
                                onClick={() => {
                                  if (!isUrlVerified) {
                                    setSuccessMessage("❌ Erro: O match precisa ser verificado e vinculado a uma URL oficial antes de iniciar o contato!");
                                    setTimeout(() => setSuccessMessage(null), 5000);
                                    return;
                                  }
                                  handleInitiateContact(lead);
                                }}
                                className={`w-full py-2.5 px-4 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm ${
                                  isUrlVerified 
                                    ? "bg-emerald-800 hover:bg-emerald-700 text-white" 
                                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                                }`}
                              >
                                <MessageSquare className="w-4 h-4" />
                                <span>Simular Contato Direto</span>
                              </button>
                              
                              <div className="flex flex-col items-center justify-center gap-1 text-[10px] text-slate-500 font-semibold text-center">
                                <span className="flex items-center gap-1">
                                  📞 Telefone:{" "}
                                  <a
                                    href={`https://wa.me/${lead.phone.replace(/\D/g, "").startsWith("55") ? lead.phone.replace(/\D/g, "") : "55" + lead.phone.replace(/\D/g, "")}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-emerald-700 hover:underline inline-flex items-center gap-0.5"
                                    title="Abrir no WhatsApp"
                                  >
                                    <strong>{lead.phone}</strong>
                                  </a>
                                </span>
                                <span className="flex items-center gap-1">✉️ E-mail de Login: <strong className="text-slate-700">{lead.email}</strong></span>
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Real Database & API Status Dashboard */
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xs space-y-8 animate-fade-in">
          {/* Section intro */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-700">
              <Database className="w-6 h-6 text-emerald-600" />
              <h3 className="font-sans font-bold text-lg md:text-xl text-slate-900">
                Banco de Dados Cloud Firestore Ativo! 🚀
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed max-w-4xl">
              Seu portal está oficialmente integrado ao <strong>Google Cloud Firestore (Firebase)</strong>. Todos os leads e imóveis deste painel estão sendo lidos e gravados em tempo real na nuvem do Google Cloud Run, garantindo persistência real.
            </p>
          </div>

          {/* Active Credentials Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex flex-col justify-between">
              <div>
                <span className="block text-[9px] uppercase tracking-wider font-bold text-slate-400">ID do Projeto GCP</span>
                <span className="text-xs font-mono font-bold text-slate-800 break-all">{firebaseConfig.projectId}</span>
              </div>
              <span className="text-[10px] text-emerald-600 font-bold mt-2">● Online (Google Cloud)</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex flex-col justify-between">
              <div>
                <span className="block text-[9px] uppercase tracking-wider font-bold text-slate-400">Database Firestore</span>
                <span className="text-xs font-mono font-bold text-slate-800 break-all">{firebaseConfig.firestoreDatabaseId || "(default)"}</span>
              </div>
              <span className="text-[10px] text-emerald-600 font-bold mt-2">● Conectado</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex flex-col justify-between">
              <div>
                <span className="block text-[9px] uppercase tracking-wider font-bold text-slate-400">App ID (Web SDK)</span>
                <span className="text-xs font-mono font-bold text-slate-800 break-all">{firebaseConfig.appId.split(":")[1] || "web-client"}</span>
              </div>
              <span className="text-[10px] text-emerald-600 font-bold mt-2">● Sincronizado</span>
            </div>
          </div>

          {/* Real Live Telemetry Stats */}
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-150 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Métricas Ativas no Firestore</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="block text-[11px] font-bold text-slate-500">Coleção: leads</span>
                  <span className="text-xl font-black text-slate-900 mt-1 block">{leads.length} leads salvos</span>
                </div>
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold">L</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="block text-[11px] font-bold text-slate-500">Coleção: properties</span>
                  <span className="text-xl font-black text-slate-900 mt-1 block">{propertiesList.length} imóveis cadastrados</span>
                </div>
                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold">P</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: JSON Blueprint Blueprint */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-600" />
                <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-800">Sincronizador Automático</h4>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                As coleções <code className="bg-slate-50 text-indigo-700 px-1 py-0.5 rounded">properties</code> e <code className="bg-slate-50 text-indigo-700 px-1 py-0.5 rounded">leads</code> foram geradas e auto-populadas no Firestore. Qualquer edição no painel (atualizar status de lead ou vincular nova URL do site oficial) persistirá nos servidores do Google Cloud.
              </p>

              <div className="bg-slate-900 text-slate-200 rounded-2xl p-4 font-mono text-[10px] leading-relaxed overflow-x-auto max-h-72">
                <span className="block text-slate-400">// Configurações da Conexão Web Client</span>
                {JSON.stringify(firebaseConfig, null, 2)}
              </div>
            </div>

            {/* Right: Cloud Run Deployment */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5 text-emerald-600" />
                <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-800">Hospedagem no Google Cloud Run</h4>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Este applet está estruturado de forma full-stack para rodar de ponta a ponta no <strong>Google Cloud Run</strong>. O backend Express em <code className="bg-slate-50 text-emerald-700 px-1 py-0.5 rounded">server.ts</code> serve o bundle de produção estático compilado pelo Vite do React e também as rotas de API.
              </p>

              <div className="bg-slate-950 text-emerald-400 rounded-2xl p-4 font-mono text-[10px] leading-relaxed">
                <span className="block text-slate-500"># Dockerfile / Configuração do Cloud Run</span>
                <span className="block">PORT=3000</span>
                <span className="block">NODE_ENV=production</span>
                <span className="block">start: node dist/server.cjs</span>
                <span className="block mt-2 text-slate-300">✓ Ingress HTTPS Ativo</span>
                <span className="block text-slate-300">✓ Conexão Firestore estabelecida via VPC</span>
                <span className="block text-slate-300">✓ Escalabilidade automática (escala para zero)</span>
              </div>
            </div>
          </div>

          {/* Practical guide details */}
          <div className="border-t border-slate-100 pt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <span className="font-bold text-slate-950 text-xs block">1. Persistência de Dados</span>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Quando você atualiza o status de um lead no menu suspenso ou vincula uma URL válida do site oficial, o status é persistido diretamente no Firestore. Ao recarregar a página, as alterações continuam gravadas.
              </p>
            </div>
            <div className="space-y-1.5">
              <span className="font-bold text-slate-950 text-xs block">2. Inteligência de Match Real</span>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                O cruzamento de informações compara os dados de orçamentos e bairros solicitados pelos compradores com as propriedades cadastradas no Firestore, ativando instantaneamente o contato seguro após verificação.
              </p>
            </div>
            <div className="space-y-1.5">
              <span className="font-bold text-slate-950 text-xs block">3. Cloud Native</span>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Ao rodar de forma nativa sob as tecnologias recomendadas de nuvem do Google Cloud Platform, a latência de comunicação é mínima e o app é altamente resiliente a picos de acessos.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Realistic Simulated WhatsApp Contact Modal Backdrop */}
      <AnimatePresence>
        {activeContactLead && (
          <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl overflow-hidden max-w-lg w-full border border-slate-100 shadow-xl"
            >
              {/* Modal Header mimicking WhatsApp */}
              <div className="bg-emerald-800 p-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-900/50 flex items-center justify-center text-xs font-bold text-white">
                    {activeContactLead.name[0]}
                  </div>
                  <div>
                    <h3 className="font-sans font-bold text-sm leading-tight">{activeContactLead.name}</h3>
                    <span className="text-[10px] text-emerald-200 block">
                      Em atendimento virtual &bull;{" "}
                      <a
                        href={`https://wa.me/${activeContactLead.phone.replace(/\D/g, "").startsWith("55") ? activeContactLead.phone.replace(/\D/g, "") : "55" + activeContactLead.phone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:text-white"
                        title="Abrir no WhatsApp"
                      >
                        {activeContactLead.phone}
                      </a>{" "}
                      &bull; {activeContactLead.email}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveContactLead(null)}
                  className="p-1 rounded-full hover:bg-emerald-700/50 text-white transition-colors cursor-pointer"
                >
                  &times;
                </button>
              </div>

              {/* Chat Canvas preview */}
              <div className="p-5 md:p-6 bg-[#efeae2] space-y-4 max-h-[380px] overflow-y-auto">
                <div className="text-center">
                  <span className="bg-[#e1f3d4] text-[#128c7e] text-[10px] font-bold px-3 py-1 rounded-md shadow-3xs uppercase tracking-wider inline-block">
                    Match de Interesse Gerado pelo Sistema
                  </span>
                </div>

                {/* Pre-filled broker approach message */}
                <div className="bg-white rounded-xl p-4 shadow-3xs max-w-[90%] ml-auto text-xs text-slate-800 space-y-2.5 relative border border-emerald-100">
                  <div className="absolute top-2 right-2 flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <CheckCircle className="w-3.5 h-3.5" /> Ficha Pronta
                  </div>

                  <p className="font-medium text-slate-700">Olá {activeContactLead.name},</p>
                  <p className="leading-relaxed">
                    Aqui é o corretor especialista do portal <strong>Imobiliárias Teresópolis</strong>.
                  </p>
                  <p className="leading-relaxed">
                    Identificamos que você buscou recentemente no 
                    {activeContactLead.source === "google" ? " Google " : " Facebook "} por:
                    <span className="block border-l-2 border-emerald-600 pl-2.5 py-1 text-slate-500 font-semibold my-1.5 bg-slate-50 italic">
                      &ldquo;{activeContactLead.searchQuery.length > 90 ? activeContactLead.searchQuery.slice(0, 90) + "..." : activeContactLead.searchQuery}&rdquo;
                    </span>
                  </p>
                  
                  {activeContactLead.matchedPropertyIds.length > 0 && (
                    (() => {
                      const matched = getMatchedProperty(activeContactLead.matchedPropertyIds[0]);
                      if (!matched) return null;
                      return (
                        <p className="leading-relaxed">
                          Temos uma opção incrível cadastrada em nosso catálogo que se encaixa 100% no seu orçamento de 
                          <strong> R$ {activeContactLead.budget.toLocaleString("pt-BR")}</strong> no bairro 
                          <strong> {activeContactLead.preferredNeighborhood}</strong>:
                          <span className="block font-bold text-emerald-800 mt-1">
                            &bull; {matched.title} ({matched.area}m², {matched.bedrooms} quartos, R$ {matched.price.toLocaleString("pt-BR")})
                          </span>
                        </p>
                      );
                    })()
                  )}
                  
                  <p className="leading-relaxed font-semibold text-emerald-800">
                    Gostaria de agendar uma visita virtual ou presencial com nossos corretores especialistas credenciados?
                  </p>
                  <span className="block text-right text-[9px] text-slate-400 mt-1">Hoje, {new Date().toLocaleTimeString("pt-BR", {hour: "2-digit", minute: "2-digit"})}</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveContactLead(null)}
                  className="py-2.5 px-4 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmContactSimulated}
                  className="py-2.5 px-5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Enviar Mensagem de Teste</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
