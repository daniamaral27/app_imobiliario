import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Filter,
  Home,
  MapPin,
  Building,
  Calculator,
  Sparkles,
  Heart,
  HelpCircle,
  TrendingUp,
  SlidersHorizontal,
  ChevronDown,
  X,
  Compass,
  Trees,
  PhoneCall,
  Users,
} from "lucide-react";
import { Property, PropertyType, DealType } from "./types";
import { PROPERTIES, NEIGHBORHOODS } from "./data";
import PropertyCard from "./components/PropertyCard";
import PropertyDetailsModal from "./components/PropertyDetailsModal";
import AgencyList from "./components/AgencyList";
import AiAssistant from "./components/AiAssistant";
import BuyerLeadsView from "./components/BuyerLeadsView";

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"catalog" | "agencies" | "ai-broker" | "leads">("catalog");

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDealType, setSelectedDealType] = useState<DealType | "ALL">("ALL");
  const [selectedPropType, setSelectedPropType] = useState<PropertyType | "ALL">("ALL");
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>("ALL");
  const [priceRange, setPriceRange] = useState<number>(4000000); // Max slider value
  const [minBedrooms, setMinBedrooms] = useState<number>(0);
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">("newest");
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);

  // Favorites state (Persisted in localStorage)
  const [favorites, setFavorites] = useState<string[]>([]);

  // Selected property for modal details
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  // Load favorites from local storage
  useEffect(() => {
    const savedFavs = localStorage.getItem("tere_properties_favs");
    if (savedFavs) {
      try {
        setFavorites(JSON.parse(savedFavs));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const toggleFavorite = (id: string) => {
    let updated;
    if (favorites.includes(id)) {
      updated = favorites.filter((favId) => favId !== id);
    } else {
      updated = [...favorites, id];
    }
    setFavorites(updated);
    localStorage.setItem("tere_properties_favs", JSON.stringify(updated));
  };

  // Quick action from Agency Directory to view properties for that specific agency
  const [filterAgencyId, setFilterAgencyId] = useState<string | null>(null);

  const handleSelectAgencyFilter = (agencyId: string) => {
    setFilterAgencyId(agencyId);
    setSelectedDealType("ALL");
    setSelectedPropType("ALL");
    setSelectedNeighborhood("ALL");
    setPriceRange(4000000);
    setMinBedrooms(0);
    setShowOnlyFavorites(false);
    setActiveTab("catalog");
  };

  // Filter listings logic
  const filteredProperties = PROPERTIES.filter((prop) => {
    // Search Term match (Title, description, neighborhood, features)
    const matchesSearch =
      searchTerm === "" ||
      prop.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prop.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prop.neighborhood.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prop.features.some((f) => f.toLowerCase().includes(searchTerm.toLowerCase()));

    // Deal type filter
    const matchesDealType = selectedDealType === "ALL" || prop.dealType === selectedDealType;

    // Property type filter
    const matchesPropType = selectedPropType === "ALL" || prop.type === selectedPropType;

    // Neighborhood filter
    const matchesNeighborhood = selectedNeighborhood === "ALL" || prop.neighborhood === selectedNeighborhood;

    // Price limit
    const matchesPrice = prop.price <= priceRange;

    // Bedrooms count
    const matchesBedrooms = prop.bedrooms >= minBedrooms;

    // Favorites restriction
    const matchesFavorites = !showOnlyFavorites || favorites.includes(prop.id);

    // Agency restriction (from directory callback)
    const matchesAgency = !filterAgencyId || prop.agencyId === filterAgencyId;

    return (
      matchesSearch &&
      matchesDealType &&
      matchesPropType &&
      matchesNeighborhood &&
      matchesPrice &&
      matchesBedrooms &&
      matchesFavorites &&
      matchesAgency
    );
  }).sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    // Default newest (mock sort based on ID or index)
    return b.createdAt.localeCompare(a.createdAt);
  });

  const featuredProperties = PROPERTIES.filter((p) => p.featured);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col justify-between">
      {/* Portal Top Navbar */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          {/* Logo & Slogan */}
          <div
            onClick={() => {
              setFilterAgencyId(null);
              setActiveTab("catalog");
            }}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center shadow-md shadow-emerald-950/10 group-hover:bg-emerald-700 transition-colors">
              <Trees className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="font-sans font-bold text-slate-950 text-base leading-none tracking-tight">
                Imobiliárias <span className="text-emerald-700">Teresópolis</span>
              </h1>
              <span className="text-[10px] text-slate-500 font-medium">Portal de Imóveis da Região Serrana</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <button
              onClick={() => {
                setFilterAgencyId(null);
                setActiveTab("catalog");
              }}
              className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === "catalog"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              Comprar & Alugar
            </button>
            <button
              onClick={() => setActiveTab("agencies")}
              className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === "agencies"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              Imobiliárias Locais
            </button>

            <button
              onClick={() => setActiveTab("leads")}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "leads"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Buscar Interessados
            </button>

            {/* AI Assistant Navigation tab */}
            <button
              onClick={() => setActiveTab("ai-broker")}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "ai-broker"
                  ? "bg-emerald-800 text-white shadow-md shadow-emerald-850/10"
                  : "bg-emerald-50 text-emerald-800 border border-emerald-100 hover:bg-emerald-100"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Corretor IA
            </button>
          </nav>

          {/* Quick Favourites Display */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setShowOnlyFavorites(!showOnlyFavorites);
                setActiveTab("catalog");
              }}
              className={`relative p-2.5 rounded-xl border transition-all cursor-pointer ${
                showOnlyFavorites
                  ? "bg-rose-50 border-rose-200 text-rose-600 shadow-xs"
                  : "bg-white border-slate-100 text-slate-600 hover:bg-slate-50"
              }`}
              title="Filtrar por salvos"
            >
              <Heart className={`w-4 h-4 ${showOnlyFavorites ? "fill-rose-600" : ""}`} />
              {favorites.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-bounce-short">
                  {favorites.length}
                </span>
              )}
            </button>

            {/* AI Floating Button Trigger for Mobile */}
            <button
              onClick={() => setActiveTab("ai-broker")}
              className="lg:hidden p-2.5 rounded-xl bg-emerald-800 text-white hover:bg-emerald-700 transition-colors cursor-pointer shadow-md shadow-emerald-950/10"
              title="Corretor IA"
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1">
        {/* Navigation bar for smaller screens */}
        <div className="lg:hidden bg-white border-b border-slate-100 py-2.5 px-4 overflow-x-auto flex gap-1.5 scrollbar-none sticky top-18 z-30 shadow-xs">
          <button
            onClick={() => {
              setFilterAgencyId(null);
              setActiveTab("catalog");
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              activeTab === "catalog" ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-700"
            }`}
          >
            Comprar & Alugar
          </button>
          <button
            onClick={() => setActiveTab("agencies")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              activeTab === "agencies" ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-700"
            }`}
          >
            Imobiliárias
          </button>
          <button
            onClick={() => setActiveTab("leads")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1 cursor-pointer ${
              activeTab === "leads" ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-700"
            }`}
          >
            <Users className="w-3 h-3" />
            Interessados
          </button>
          <button
            onClick={() => setActiveTab("ai-broker")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-1 cursor-pointer ${
              activeTab === "ai-broker" ? "bg-emerald-800 text-white" : "bg-emerald-50 text-emerald-800 border border-emerald-100"
            }`}
          >
            <Sparkles className="w-3 h-3" />
            Corretor IA
          </button>
        </div>

        {activeTab === "catalog" && (
          <div className="space-y-12">
            {/* Elegant Misty Mountain Hero Cover */}
            <section className="relative bg-slate-950 text-white overflow-hidden py-16 md:py-24">
              {/* Forest Mountain Background Art Illustration */}
              <div className="absolute inset-0 z-0 bg-cover bg-center opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80')" }}></div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent z-0"></div>

              <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 md:space-y-8">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                    <Trees className="w-3.5 h-3.5" /> Clima de Montanha & Qualidade de Vida
                  </span>
                  <h2 className="font-sans font-bold text-3xl md:text-5xl tracking-tight leading-tight">
                    Encontre seu Refúgio Perfeito em <span className="text-emerald-400">Teresópolis</span>
                  </h2>
                  <p className="text-sm md:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
                    Casas acolhedoras com lareira, modernos apartamentos planos, terrenos cinematográficos e os melhores sítios na serra com assessoria credenciada.
                  </p>
                </div>

                {/* Integrated Quick Search bar */}
                <div className="bg-white rounded-2xl p-3 md:p-4 shadow-xl border border-slate-100 max-w-4xl mx-auto text-slate-800">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    {/* Location input search */}
                    <div className="relative md:col-span-2">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
                      <input
                        type="text"
                        placeholder="Busque por bairro, rua ou palavras como 'lareira', 'piscina'..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium outline-hidden"
                      />
                    </div>

                    {/* Deal Type select */}
                    <div>
                      <select
                        value={selectedDealType}
                        onChange={(e) => setSelectedDealType(e.target.value as DealType | "ALL")}
                        className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 rounded-xl py-2.5 px-3.5 text-xs font-semibold outline-hidden text-slate-700"
                      >
                        <option value="ALL">Venda ou Aluguel</option>
                        <option value="VENDA">Para Comprar</option>
                        <option value="ALUGUEL">Para Alugar</option>
                      </select>
                    </div>

                    {/* Property type select */}
                    <div>
                      <select
                        value={selectedPropType}
                        onChange={(e) => setSelectedPropType(e.target.value as PropertyType | "ALL")}
                        className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 rounded-xl py-2.5 px-3.5 text-xs font-semibold outline-hidden text-slate-700"
                      >
                        <option value="ALL">Todos os Tipos</option>
                        <option value="CASA">Casas de Campo</option>
                        <option value="APARTAMENTO">Apartamentos</option>
                        <option value="COBERTURA">Coberturas</option>
                        <option value="CHALE">Chalés Rústicos</option>
                        <option value="TERRENO">Terrenos</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Catalog Main section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                {/* Advanced sidebar filters dock */}
                <div className="lg:col-span-1 bg-white rounded-2xl p-5 border border-slate-100 space-y-6 sticky top-24 z-20 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="w-4 h-4 text-slate-900" />
                      <span className="font-sans font-bold text-xs uppercase tracking-wider text-slate-950">Filtros Avançados</span>
                    </div>
                    {(searchTerm || selectedDealType !== "ALL" || selectedPropType !== "ALL" || selectedNeighborhood !== "ALL" || minBedrooms > 0 || filterAgencyId) && (
                      <button
                        onClick={() => {
                          setSearchTerm("");
                          setSelectedDealType("ALL");
                          setSelectedPropType("ALL");
                          setSelectedNeighborhood("ALL");
                          setPriceRange(4000000);
                          setMinBedrooms(0);
                          setFilterAgencyId(null);
                        }}
                        className="text-[10px] text-emerald-700 hover:text-emerald-900 font-bold tracking-wider uppercase cursor-pointer"
                      >
                        Limpar
                      </button>
                    )}
                  </div>

                  {/* Neighborhood Selector */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Bairro / Região</label>
                    <select
                      value={selectedNeighborhood}
                      onChange={(e) => setSelectedNeighborhood(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs font-semibold outline-hidden text-slate-700"
                    >
                      <option value="ALL">Qualquer Bairro</option>
                      {NEIGHBORHOODS.map((neigh, idx) => (
                        <option key={idx} value={neigh.name}>
                          {neigh.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Price Limit Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Preço Máximo</label>
                      <span className="text-xs font-mono font-bold text-emerald-800">
                        {priceRange.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 })}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2000}
                      max={4000000}
                      step={selectedDealType === "ALUGUEL" ? 100 : 20000}
                      value={priceRange}
                      onChange={(e) => setPriceRange(Number(e.target.value))}
                      className="w-full accent-emerald-700 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                      <span>R$ 2 mil</span>
                      <span>R$ 4 milhões</span>
                    </div>
                  </div>

                  {/* Min Bedrooms filter */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Mínimo de Quartos</label>
                    <div className="grid grid-cols-5 gap-1 bg-slate-50 p-1 rounded-xl">
                      {[0, 1, 2, 3, 4].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setMinBedrooms(num)}
                          className={`py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                            minBedrooms === num
                              ? "bg-slate-900 text-white"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {num === 0 ? "Alt" : `${num}+`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sort Selection */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Ordenar Resultados</label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs font-semibold outline-hidden text-slate-700"
                    >
                      <option value="newest">Anúncios Recentes</option>
                      <option value="price-asc">Menor Preço</option>
                      <option value="price-desc">Maior Preço</option>
                    </select>
                  </div>

                  {filterAgencyId && (
                    <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-between text-xs">
                      <div>
                        <span className="block text-[10px] text-emerald-800 font-bold uppercase tracking-wider">Filtro por Agência</span>
                        <span className="font-semibold text-slate-700">Filtrando imobiliária</span>
                      </div>
                      <button
                        onClick={() => setFilterAgencyId(null)}
                        className="p-1 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Grid of Results */}
                <div className="lg:col-span-3 space-y-6">
                  {/* Results metrics */}
                  <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-2xl border border-slate-100">
                    <span className="text-xs font-semibold text-slate-500">
                      Mostrando <span className="text-slate-900 font-bold">{filteredProperties.length}</span> imóveis correspondentes
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-700">Atualizado hoje</span>
                    </div>
                  </div>

                  {/* Fallback Empty State */}
                  {filteredProperties.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 space-y-4">
                      <div className="w-12 h-12 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mx-auto">
                        <Home className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-sans font-bold text-slate-900 text-sm">Nenhum Imóvel Encontrado</h4>
                        <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                          Não encontramos listagens correspondentes aos seus filtros atuais. Experimente reduzir as restrições ou converse direto com nosso assistente virtual.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchTerm("");
                          setSelectedDealType("ALL");
                          setSelectedPropType("ALL");
                          setSelectedNeighborhood("ALL");
                          setPriceRange(4000000);
                          setMinBedrooms(0);
                          setFilterAgencyId(null);
                        }}
                        className="py-2.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-950 text-white font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Limpar Todos os Filtros
                      </button>
                    </div>
                  ) : (
                    <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      <AnimatePresence mode="popLayout">
                        {filteredProperties.map((prop) => (
                          <PropertyCard
                            key={prop.id}
                            property={prop}
                            isFavorite={favorites.includes(prop.id)}
                            onToggleFavorite={() => toggleFavorite(prop.id)}
                            onSelect={() => setSelectedProperty(prop)}
                          />
                        ))}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </div>
              </div>
            </section>

            {/* Why buy in Teresopolis Highlight Section */}
            <section className="bg-slate-900 text-white py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                <div className="text-center max-w-2xl mx-auto space-y-3">
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Cidade Segura e Verde</span>
                  <h3 className="font-sans font-bold text-2xl md:text-3xl">Por que escolher Teresópolis-RJ?</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Teresópolis oferece o melhor refúgio montanhês a apenas 1 hora e meia da capital do Rio de Janeiro. Ar mais puro do estado, infraestrutura de alto nível e sossego.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-800 space-y-4 text-center">
                    <div className="w-12 h-12 bg-emerald-800 text-emerald-200 rounded-xl flex items-center justify-center mx-auto">
                      <Trees className="w-6 h-6" />
                    </div>
                    <h4 className="font-sans font-bold text-sm">Natureza Preservada</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Sede do Parque Nacional da Serra dos Órgãos, lar de florestas exuberantes, dezenas de cachoeiras de águas límpidas e trilhas incríveis como a Pedra do Sino.
                    </p>
                  </div>

                  <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-800 space-y-4 text-center">
                    <div className="w-12 h-12 bg-emerald-800 text-emerald-200 rounded-xl flex items-center justify-center mx-auto">
                      <Compass className="w-6 h-6" />
                    </div>
                    <h4 className="font-sans font-bold text-sm">Clima Exclusivo</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Famoso clima europeu onde a temperatura cai de verdade no inverno brasileiro. Estação perfeita para lareira, casacos elegantes, fondues e vinhos.
                    </p>
                  </div>

                  <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-800 space-y-4 text-center">
                    <div className="w-12 h-12 bg-emerald-800 text-emerald-200 rounded-xl flex items-center justify-center mx-auto">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <h4 className="font-sans font-bold text-sm">Valorização Constante</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Forte e contínua valorização imobiliária por ser o destino de final de semana preferido de famílias do Rio de Janeiro em busca de extrema segurança.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Other Tab orchestration views */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {activeTab === "agencies" && (
            <AgencyList onSelectAgencyFilter={handleSelectAgencyFilter} />
          )}

          {activeTab === "leads" && (
            <BuyerLeadsView onSelectProperty={(prop) => setSelectedProperty(prop)} />
          )}

          {activeTab === "ai-broker" && <AiAssistant />}
        </div>
      </main>

      {/* Portal Bottom Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-900 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo brand info */}
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center">
                <Trees className="w-5.5 h-5.5" />
              </div>
              <h4 className="font-sans font-bold text-white text-sm leading-none tracking-tight">
                Imobiliárias <span className="text-emerald-400">Teresópolis</span>
              </h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed max-w-sm">
              O maior portal de busca imobiliária, aluguel de temporada e consultoria de financiamento habitacional de Teresópolis, RJ. Encontre o lar dos seus sonhos nas montanhas com segurança jurídica completa.
            </p>
            <p className="text-[10px] text-slate-500">
              © {new Date().getFullYear()} Imobiliárias Teresópolis. Desenvolvido com carinho para a região serrana. Todos os direitos reservados.
            </p>
          </div>

          {/* Quick links */}
          <div className="space-y-3">
            <h5 className="text-white text-xs font-bold uppercase tracking-wider">Acesso Rápido</h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setActiveTab("catalog")} className="hover:text-emerald-400 transition-colors text-left">
                  Buscar Imóveis
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("agencies")} className="hover:text-emerald-400 transition-colors text-left">
                  Agências Credenciadas
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("leads")} className="hover:text-emerald-400 transition-colors text-left">
                  Intenções de Compra (Leads)
                </button>
              </li>
            </ul>
          </div>

          {/* Contacts and details */}
          <div className="space-y-3">
            <h5 className="text-white text-xs font-bold uppercase tracking-wider">Região Atendida</h5>
            <div className="space-y-2 text-[11px] leading-relaxed">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>Teresópolis, Rio de Janeiro (Bairros: Alto, Comary, Agriões, Várzea, Quebra Frascos, Albuquerque, Posse, Cascata do Imbuí).</span>
              </div>
              <p className="text-[10px] text-slate-500">
                Imobiliárias registradas sob CRECI-RJ Região da Serra 13ª Região.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Portal Details Modal Backdrop Anchor */}
      <AnimatePresence>
        {selectedProperty && (
          <PropertyDetailsModal
            property={selectedProperty}
            isFavorite={favorites.includes(selectedProperty.id)}
            onToggleFavorite={() => toggleFavorite(selectedProperty.id)}
            onClose={() => setSelectedProperty(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
