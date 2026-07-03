import { motion } from "motion/react";
import { Star, MapPin, Phone, Mail, MessageCircle, ArrowRight, UserCheck } from "lucide-react";
import { Agency } from "../types";
import { AGENCIES } from "../data";

interface AgencyListProps {
  onSelectAgencyFilter: (agencyId: string) => void;
}

export default function AgencyList({ onSelectAgencyFilter }: AgencyListProps) {
  const getWhatsAppLink = (agency: Agency) => {
    const text = encodeURIComponent(
      "Olá! Vi a sua imobiliária no portal Imobiliárias Teresópolis e gostaria de agendar uma consulta sobre opções de imóveis na serra."
    );
    return `https://wa.me/${agency.whatsapp.replace(/\D/g, "")}?text=${text}`;
  };

  return (
    <div className="space-y-8" id="agency-list-view">
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl text-center sm:text-left">
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest block">Credenciamento e Segurança</span>
          <h2 className="font-sans font-bold text-xl md:text-2xl">Imobiliárias Parceiras em Teresópolis</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Todas as agências cadastradas em nosso portal são devidamente credenciadas e fiscalizadas pelo CRECI-RJ (Conselho Regional de Corretores de Imóveis). Compre e alugue com total segurança jurídica e assessoria profissional qualificada.
          </p>
        </div>
        <div className="shrink-0 flex items-center gap-1.5 bg-emerald-800/30 border border-emerald-500/20 px-4 py-2 rounded-2xl">
          <UserCheck className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-semibold text-emerald-300">100% CRECI Regular</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {AGENCIES.map((agency) => (
          <motion.div
            id={`agency-card-${agency.id}`}
            key={agency.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition-shadow p-6 flex flex-col justify-between"
          >
            <div>
              {/* Header Info */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={agency.logo}
                    alt={agency.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-100 shrink-0"
                  />
                  <div>
                    <h3 className="font-sans font-bold text-slate-950 text-base leading-tight">
                      {agency.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1 text-xs">
                      <div className="flex items-center text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                        <span className="font-bold ml-0.5">{agency.rating.toFixed(1)}</span>
                      </div>
                      <span className="text-slate-400">({agency.reviewsCount} avaliações)</span>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-md">
                  CRECI RJ-J
                </span>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                {agency.description}
              </p>

              {/* Specialties */}
              <div className="flex flex-wrap gap-1.5 mb-5">
                {agency.specialties.map((spec, sIdx) => (
                  <span
                    key={sIdx}
                    className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg"
                  >
                    {spec}
                  </span>
                ))}
              </div>

              {/* Address & Contact Info Grid */}
              <div className="space-y-2 border-t border-slate-50 pt-4 mb-6 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{agency.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Telefone comercial: {agency.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="truncate">{agency.email}</span>
                </div>
              </div>

              {/* Agents list */}
              {agency.agents.length > 0 && (
                <div className="mb-6 space-y-2.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Corretores Principais
                  </span>
                  <div className="flex flex-col gap-2">
                    {agency.agents.map((agent, aIdx) => (
                      <div key={aIdx} className="flex items-center gap-2 bg-slate-50/50 p-2 rounded-xl border border-slate-100/50">
                        <img
                          src={agent.avatar}
                          alt={agent.name}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover shrink-0"
                        />
                        <div>
                          <p className="text-xs font-semibold text-slate-800 leading-none">{agent.name}</p>
                          <span className="text-[9px] text-slate-400">{agent.role}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions Footer */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-50">
              <a
                href={getWhatsAppLink(agency)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors cursor-pointer text-center"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-white text-emerald-600" />
                WhatsApp
              </a>

              <button
                type="button"
                onClick={() => onSelectAgencyFilter(agency.id)}
                className="flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-950 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Ver Imóveis
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
