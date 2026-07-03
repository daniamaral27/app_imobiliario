import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Building, MapPin, DollarSign, Sparkles, CheckCircle, Lightbulb, BookOpen } from "lucide-react";
import { NEIGHBORHOODS } from "../data";

export default function OwnerForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [propType, setPropType] = useState("CASA");
  const [dealType, setDealType] = useState("VENDA");
  const [neighborhood, setNeighborhood] = useState("Alto");
  const [area, setArea] = useState<number>(100);
  const [bedrooms, setBedrooms] = useState<number>(2);
  const [condition, setCondition] = useState("EXCELENTE");
  const [submitted, setSubmitted] = useState(false);

  // Estimator results
  const [estimatedValue, setEstimatedValue] = useState(0);
  const [brokerCommission, setBrokerCommission] = useState(0);

  useEffect(() => {
    // Find average sqm price for selected neighborhood
    const selectedNeigh = NEIGHBORHOODS.find((n) => n.name === neighborhood) || NEIGHBORHOODS[0];
    let basePricePerSqm = selectedNeigh.averagePricePerSqm;

    // Adjust based on property type
    if (propType === "APARTAMENTO") basePricePerSqm *= 0.95;
    if (propType === "COBERTURA") basePricePerSqm *= 1.4;
    if (propType === "CHALE") basePricePerSqm *= 1.1;
    if (propType === "TERRENO") basePricePerSqm *= 0.45;

    // Adjust based on condition
    if (condition === "NOVO") basePricePerSqm *= 1.15;
    if (condition === "PRECISA_REFORMA") basePricePerSqm *= 0.75;

    let finalPrice = basePricePerSqm * area;

    // Rent calculation conversion: ~0.4% to 0.5% of value per month
    if (dealType === "ALUGUEL") {
      finalPrice = finalPrice * 0.0045;
      setBrokerCommission(finalPrice); // 1 full rent for rental setup in Brazil
    } else {
      setBrokerCommission(finalPrice * 0.06); // 6% broker commission typical for sales in Brazil
    }

    setEstimatedValue(Math.round(finalPrice));
  }, [propType, dealType, neighborhood, area, condition]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    setSubmitted(true);
  };

  const resetForm = () => {
    setName("");
    setPhone("");
    setSubmitted(false);
  };

  const formatBRL = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  return (
    <div className="space-y-8" id="owner-listing-view">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left Columns: Form */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xs">
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12 space-y-5"
            >
              <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="font-sans font-bold text-slate-900 text-lg md:text-xl">Imóvel Cadastrado com Sucesso!</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  Obrigado, <span className="font-bold text-slate-900">{name}</span>. Nossos corretores associados em Teresópolis já receberam os detalhes do seu imóvel e entrarão em contato no celular <span className="font-bold text-slate-900">{phone}</span> dentro de poucas horas.
                </p>
              </div>
              <div className="p-4 bg-emerald-50 text-emerald-800 text-xs rounded-2xl border border-emerald-100 max-w-md mx-auto">
                Valoração provisória gerada no sistema: <span className="font-bold font-mono">{formatBRL(estimatedValue)}</span> ({dealType === "VENDA" ? "Preço de Venda" : "Aluguel Estimado"})
              </div>
              <button
                type="button"
                onClick={resetForm}
                className="py-2.5 px-6 rounded-xl bg-slate-900 hover:bg-slate-950 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Cadastrar Outro Imóvel
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <h2 className="font-sans font-bold text-slate-950 text-lg">Cadastre seu Imóvel Grátis</h2>
                <p className="text-xs text-slate-500 leading-normal">
                  Preencha os dados básicos abaixo para estimar o valor e direcionar seu imóvel para as imobiliárias líderes em Teresópolis de forma rápida e segura.
                </p>
              </div>

              {/* Personal Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Seu Nome Completo</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Carlos de Souza"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Telefone / WhatsApp</label>
                  <input
                    type="tel"
                    required
                    placeholder="Ex: (21) 98888-7777"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-6 space-y-4">
                <h3 className="font-sans font-semibold text-slate-900 text-xs uppercase tracking-wider">Dados do Imóvel</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Property type */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de Imóvel</label>
                    <select
                      value={propType}
                      onChange={(e) => setPropType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900 font-medium"
                    >
                      <option value="CASA">Casa de Campo / Condomínio</option>
                      <option value="APARTAMENTO">Apartamento Comum</option>
                      <option value="COBERTURA">Cobertura Duplex/Triplex</option>
                      <option value="CHALE">Chalé Rústico de Montanha</option>
                      <option value="TERRENO">Terreno ou Lote Vazio</option>
                    </select>
                  </div>

                  {/* Goal type */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Objetivo de Cadastro</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDealType("VENDA")}
                        className={`py-2 px-3 text-xs font-semibold rounded-xl border cursor-pointer transition-colors ${
                          dealType === "VENDA"
                            ? "bg-slate-950 border-slate-950 text-white"
                            : "bg-white border-slate-200 text-slate-700"
                        }`}
                      >
                        Vender Imóvel
                      </button>
                      <button
                        type="button"
                        onClick={() => setDealType("ALUGUEL")}
                        className={`py-2 px-3 text-xs font-semibold rounded-xl border cursor-pointer transition-colors ${
                          dealType === "ALUGUEL"
                            ? "bg-slate-950 border-slate-950 text-white"
                            : "bg-white border-slate-200 text-slate-700"
                        }`}
                      >
                        Alugar Imóvel
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Neighborhood */}
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Bairro em Teresópolis</label>
                    <select
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900"
                    >
                      {NEIGHBORHOODS.map((neigh, nIdx) => (
                        <option key={nIdx} value={neigh.name}>
                          {neigh.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Area */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Área Útil (m²)</label>
                    <input
                      type="number"
                      min={10}
                      max={10000}
                      value={area}
                      onChange={(e) => setArea(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900"
                    />
                  </div>

                  {/* Bedrooms */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Quartos Totais</label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={bedrooms}
                      onChange={(e) => setBedrooms(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900"
                    />
                  </div>
                </div>

                {/* Condition */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estado de Conservação</label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs outline-hidden text-slate-900"
                  >
                    <option value="NOVO">Novo / Lançamento ou Primeira Ocupação</option>
                    <option value="EXCELENTE">Excelente estado de conservação (Reformado recentemente)</option>
                    <option value="BOM">Bom estado (Sem necessidade de reparos imediatos)</option>
                    <option value="PRECISA_REFORMA">Precisa de Reparos ou Reforma Geral</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer"
              >
                Cadastrar Imóvel e Enviar para Avaliação
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Estimator Result & Tips */}
        <div className="lg:col-span-2 space-y-6">
          {/* Estimated Value Card */}
          <div className="bg-slate-950 text-white rounded-3xl p-6 border border-slate-800 space-y-5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h3 className="font-sans font-bold text-sm">Estimador Inteligente de Preços</h3>
            </div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Preço de referência sugerido com base nos m² cadastrados de imóveis similares negociados recentemente no bairro <span className="text-white font-bold">{neighborhood}</span>.
            </p>

            <div className="space-y-1 py-2 border-t border-b border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Valor Estimado do seu Imóvel</span>
              <span className="text-2xl font-bold font-mono text-emerald-400">
                {formatBRL(estimatedValue)}
              </span>
              {dealType === "ALUGUEL" && <span className="text-xs text-slate-300"> /mês de aluguel</span>}
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">
                {dealType === "VENDA" ? "Comissão de Corretor (6%):" : "Taxa de Adm. (1º Aluguel):"}
              </span>
              <span className="font-mono font-semibold text-slate-200">{formatBRL(brokerCommission)}</span>
            </div>

            <p className="text-[10px] text-slate-500 leading-relaxed italic">
              *A avaliação definitiva é realizada presencialmente pelo perito avaliador imobiliário cadastrado junto ao CNAI/CRECI.
            </p>
          </div>

          {/* Staging Tips for Mountain Properties */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 space-y-4 shadow-xs">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-emerald-700" />
              <h4 className="font-sans font-bold text-slate-950 text-xs">Como valorizar seu Imóvel na Serra</h4>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex gap-2">
                <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">1</span>
                <p>
                  <span className="font-semibold text-slate-900">Destaque a Lareira:</span> Em Teresópolis, o clima frio é um forte argumento de venda. Limpe a lareira e posicione lenhas estéticas próximas para fotos.
                </p>
              </div>

              <div className="flex gap-2">
                <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">2</span>
                <p>
                  <span className="font-semibold text-slate-900">Insolação e Mofo:</span> Clima úmido é comum. Abra todas as janelas para ventilar bem e remover odores antes das visitas presenciais dos corretores e interessados.
                </p>
              </div>

              <div className="flex gap-2">
                <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">3</span>
                <p>
                  <span className="font-semibold text-slate-900">Fotos das Vistas:</span> Se o imóvel possui vista para as montanhas ou para a Granja Comary, agende as fotos em dias limpos pela manhã, quando as montanhas estão mais visíveis.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
