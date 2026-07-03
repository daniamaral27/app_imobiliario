import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Bed,
  Bath,
  Car,
  Maximize2,
  MapPin,
  Heart,
  Phone,
  MessageCircle,
  Building,
  Check,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Info,
  Facebook,
} from "lucide-react";
import { Property, Agency } from "../types";
import { AGENCIES } from "../data";

interface PropertyDetailsModalProps {
  property: Property;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
}

export default function PropertyDetailsModal({
  property,
  isFavorite,
  onToggleFavorite,
  onClose,
}: PropertyDetailsModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formMessage, setFormMessage] = useState(
    `Olá! Gostaria de agendar uma visita para conhecer o imóvel: "${property.title}" (Cód. ${property.id}).`
  );
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Mortgage/financing quick simulation states
  const [downPayment, setDownPayment] = useState<number>(Math.round(property.price * 0.2));
  const [termYears, setTermYears] = useState<number>(30);
  const [interestRate, setInterestRate] = useState<number>(10.5); // % p.a. typical Brazilian rate
  const [monthlyInstallment, setMonthlyInstallment] = useState<number>(0);

  const agency: Agency = AGENCIES.find((a) => a.id === property.agencyId) || AGENCIES[0];

  useEffect(() => {
    // Basic Price (French) amortization simulation for quick monthly payment calculation
    const financedAmount = property.price - downPayment;
    if (financedAmount <= 0) {
      setMonthlyInstallment(0);
      return;
    }

    const monthlyInterest = interestRate / 100 / 12;
    const totalMonths = termYears * 12;

    if (monthlyInterest === 0) {
      setMonthlyInstallment(financedAmount / totalMonths);
    } else {
      const installment =
        (financedAmount * monthlyInterest * Math.pow(1 + monthlyInterest, totalMonths)) /
        (Math.pow(1 + monthlyInterest, totalMonths) - 1);
      setMonthlyInstallment(installment);
    }
  }, [downPayment, termYears, interestRate, property.price]);

  const handleNextImage = () => {
    setActiveImageIdx((prev) => (prev + 1) % property.images.length);
  };

  const handlePrevImage = () => {
    setActiveImageIdx((prev) => (prev - 1 + property.images.length) % property.images.length);
  };

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPhone) return;
    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setFormName("");
      setFormPhone("");
      setFormEmail("");
    }, 4000);
  };

  // Pre-fill a WhatsApp link using the agency phone
  const getWhatsAppLink = () => {
    const text = encodeURIComponent(
      `Olá, encontrei o imóvel "${property.title}" (Preço: ${property.price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}) no portal Imobiliárias Teresópolis e gostaria de agendar uma visita.`
    );
    return `https://wa.me/${agency.whatsapp.replace(/\D/g, "")}?text=${text}`;
  };

  const formatPrice = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-xs flex justify-center items-start p-4 md:p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 30 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="bg-white w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col md:my-4"
        id={`property-details-modal-${property.id}`}
      >
        {/* Sticky Header for Mobile/Desktop */}
        <div className="flex items-center justify-between p-4 md:p-6 border-b border-slate-100 bg-white sticky top-0 z-10">
          <div className="flex flex-col">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {property.dealType === "VENDA" ? "Comprar Imóvel" : "Locação Residencial"}
            </span>
            <h2 className="font-sans font-bold text-slate-900 text-base md:text-xl line-clamp-1">
              {property.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleFavorite}
              className="p-2 rounded-xl bg-slate-50 text-slate-700 hover:text-rose-500 hover:bg-slate-100 transition-colors"
              title="Favoritar imóvel"
            >
              <Heart className={`w-5 h-5 ${isFavorite ? "fill-rose-500 text-rose-500" : ""}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Main Content Container */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
          {/* Left Columns: Media, Description, Features, and Financing */}
          <div className="lg:col-span-2 p-4 md:p-6 lg:p-8 space-y-8 border-r border-slate-100 max-h-[80vh] overflow-y-auto">
            {/* Image Slider Component */}
            <div className="relative rounded-2xl overflow-hidden aspect-[16/9] bg-slate-100 shadow-xs group">
              <img
                src={property.images[activeImageIdx]}
                alt={`${property.title} - Foto ${activeImageIdx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />

              {property.images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 text-slate-800 hover:bg-white shadow-xs transition-colors cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Imagem anterior"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 text-slate-800 hover:bg-white shadow-xs transition-colors cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Próxima imagem"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-4 right-4 bg-slate-950/75 text-white px-3 py-1 rounded-full text-xs font-medium">
                    {activeImageIdx + 1} de {property.images.length}
                  </div>
                </>
              )}
            </div>

            {/* Price & Primary Details Grid */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <span className="text-sm font-medium text-slate-500">Valor total</span>
                  <div className="text-2xl md:text-3xl font-sans font-bold text-slate-950">
                    {formatPrice(property.price)}
                    {property.dealType === "ALUGUEL" && (
                      <span className="text-base font-normal text-slate-500"> /mês</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-slate-600 bg-slate-50 p-3 rounded-2xl">
                  {property.condoFee && (
                    <div>
                      <span className="block text-xs font-normal text-slate-500">Condomínio</span>
                      <span className="font-semibold text-slate-900">{formatPrice(property.condoFee)}</span>
                    </div>
                  )}
                  {property.iptu && (
                    <div>
                      <span className="block text-xs font-normal text-slate-500">IPTU anual</span>
                      <span className="font-semibold text-slate-900">{formatPrice(property.iptu)}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-slate-600 text-sm">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>{property.address} - {property.neighborhood}, Teresópolis - RJ</span>
              </div>
            </div>

            {/* Core Specs Row */}
            <div className="grid grid-cols-4 gap-3 py-4 px-2 border-t border-b border-slate-100 text-slate-700 text-sm">
              <div className="flex items-center gap-2.5">
                <Bed className="w-5 h-5 text-emerald-700" />
                <div>
                  <span className="block text-xs text-slate-500">Quartos</span>
                  <span className="font-semibold">{property.bedrooms} ({property.suites} Suíte{property.suites !== 1 ? "s" : ""})</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Bath className="w-5 h-5 text-emerald-700" />
                <div>
                  <span className="block text-xs text-slate-500">Banheiros</span>
                  <span className="font-semibold">{property.bathrooms}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Car className="w-5 h-5 text-emerald-700" />
                <div>
                  <span className="block text-xs text-slate-500">Garagem</span>
                  <span className="font-semibold">{property.parkingSpots} vaga{property.parkingSpots !== 1 ? "s" : ""}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Maximize2 className="w-5 h-5 text-emerald-700" />
                <div>
                  <span className="block text-xs text-slate-500">Área útil</span>
                  <span className="font-semibold">{property.area} m²</span>
                </div>
              </div>
            </div>

            {/* Description Paragraph */}
            <div className="space-y-3">
              <h3 className="font-sans font-bold text-slate-900 text-base">Descrição do Imóvel</h3>
              <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Features list */}
            <div className="space-y-4">
              <h3 className="font-sans font-bold text-slate-900 text-base">Características & Lazer</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {property.features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-emerald-50/40 p-2.5 rounded-xl border border-emerald-50">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-xs font-medium text-slate-700">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Embedded Financial Simulator (only for Selling type) */}
            {property.dealType === "VENDA" && (
              <div className="bg-slate-50 rounded-2xl p-5 md:p-6 border border-slate-100 space-y-5">
                <div className="flex items-center gap-2 text-slate-900">
                  <Calculator className="w-5 h-5 text-emerald-700" />
                  <h3 className="font-sans font-bold text-base">Simulador de Financiamento Rápido</h3>
                </div>
                <p className="text-xs text-slate-500">
                  Simulação com base no Sistema de Amortização Price. Você pode alterar as variáveis abaixo para simular parcelas aproximadas do seu novo imóvel na serra.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Down Payment Option */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Entrada (Mín. 20%)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-semibold">R$</span>
                      <input
                        type="number"
                        min={property.price * 0.1}
                        max={property.price * 0.9}
                        value={downPayment}
                        onChange={(e) => setDownPayment(Number(e.target.value))}
                        className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl py-2 pl-9 pr-3 text-xs outline-hidden text-slate-900"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      {Math.round((downPayment / property.price) * 100)}% do imóvel
                    </span>
                  </div>

                  {/* Term/Duration Option */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Prazo (Anos)
                    </label>
                    <select
                      value={termYears}
                      onChange={(e) => setTermYears(Number(e.target.value))}
                      className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900"
                    >
                      <option value={10}>10 Anos (120 meses)</option>
                      <option value={15}>15 Anos (180 meses)</option>
                      <option value={20}>20 Anos (240 meses)</option>
                      <option value={25}>25 Anos (300 meses)</option>
                      <option value={30}>30 Anos (360 meses)</option>
                      <option value={35}>35 Anos (420 meses)</option>
                    </select>
                  </div>

                  {/* Annual Interest Rate Option */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Taxa de Juros (% a.a.)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="5"
                      max="20"
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900"
                    />
                  </div>
                </div>

                {/* Simulation Result display */}
                <div className="bg-emerald-800 text-white p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="block text-xs text-emerald-200">Parcela mensal inicial aproximada</span>
                    <span className="text-xl md:text-2xl font-bold font-mono">
                      {monthlyInstallment.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </span>
                  </div>
                  <div className="hidden sm:block bg-emerald-700/60 p-2 rounded-lg text-xs text-center text-emerald-100 max-w-[150px]">
                    Valor Financiado: <br />
                    <span className="font-bold text-white">{(property.price - downPayment).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 })}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-slate-500 text-[11px] leading-relaxed">
                  <Info className="w-3.5 h-3.5 shrink-0 text-emerald-600 mt-0.5" />
                  <span>
                    A simulação é apenas informativa e não garante concessão de crédito. Os bancos utilizam regras como teto de comprometimento de renda (geralmente até 30% da renda bruta familiar).
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Listing Agency Profile & Contact Form */}
          <div className="p-4 md:p-6 lg:p-8 bg-slate-50 space-y-6 max-h-[80vh] overflow-y-auto">
            {/* Agency info header */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 space-y-4 shadow-xs">
              <span className="text-[10px] font-bold text-emerald-700 tracking-wider uppercase block">
                Imobiliária Responsável
              </span>
              <div className="flex items-center gap-3">
                <img
                  src={agency.logo}
                  alt={agency.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0"
                />
                <div>
                  <h4 className="font-sans font-bold text-slate-900 text-sm leading-snug">
                    {agency.name}
                  </h4>
                  <span className="text-xs text-slate-500">CRECI RJ-{agency.id === "serra-imoveis" ? "4210-J" : "5922-J"}</span>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-normal line-clamp-3">
                {agency.description}
              </p>

              {/* Facebook Marketplace Link */}
              {property.officialUrl && (
                <a
                  href={property.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-xs cursor-pointer"
                >
                  <Facebook className="w-4.5 h-4.5 text-white" />
                  Ver Anúncio no Facebook
                </a>
              )}

              {/* Instant WhatsApp Shortcut */}
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors shadow-xs cursor-pointer"
              >
                <MessageCircle className="w-4.5 h-4.5 fill-white text-emerald-600" />
                Falar no WhatsApp
              </a>

              <a
                href={`tel:${agency.phone.replace(/\D/g, "")}`}
                className="flex items-center justify-center gap-2 w-full py-2 px-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-medium text-xs transition-colors cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" />
                Ligar: {agency.phone}
              </a>
            </div>

            {/* Email contact form */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 space-y-4 shadow-xs">
              <h4 className="font-sans font-bold text-slate-950 text-sm">
                Agendar Visita por E-mail
              </h4>

              {formSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-100 text-center font-medium"
                >
                  Mensagem enviada com sucesso! A imobiliária {agency.name} entrará em contato em breve para confirmar seu agendamento.
                </motion.div>
              ) : (
                <form onSubmit={handleSubmitContact} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Seu Nome
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: João da Silva"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Telefone / Celular
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="Ex: (21) 99999-9999"
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      E-mail (opcional)
                    </label>
                    <input
                      type="email"
                      placeholder="Ex: joao@email.com"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Mensagem
                    </label>
                    <textarea
                      rows={3}
                      value={formMessage}
                      onChange={(e) => setFormMessage(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-950 text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Enviar Mensagem
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
