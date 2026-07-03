import { motion } from "motion/react";
import { Bed, Bath, Car, Maximize2, MapPin, Heart, Sparkles } from "lucide-react";
import { Property, PropertyType } from "../types";

interface PropertyCardProps {
  key?: string;
  property: Property;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onSelect: () => void;
}

export default function PropertyCard({
  property,
  isFavorite,
  onToggleFavorite,
  onSelect,
}: PropertyCardProps) {
  // Format price helper (Brazilian Real)
  const formatPrice = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const getTypeLabel = (type: PropertyType) => {
    switch (type) {
      case PropertyType.CASA:
        return "Casa";
      case PropertyType.APARTAMENTO:
        return "Apartamento";
      case PropertyType.COBERTURA:
        return "Cobertura";
      case PropertyType.TERRENO:
        return "Terreno";
      case PropertyType.CHALE:
        return "Chalé";
      default:
        return "Imóvel";
    }
  };

  return (
    <motion.div
      id={`property-card-${property.id}`}
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full"
    >
      {/* Property Image Cover */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={property.images[0]}
          alt={property.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Favorite Button */}
        <button
          id={`favorite-btn-${property.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 backdrop-blur-xs text-slate-700 hover:text-rose-500 hover:bg-white shadow-sm transition-colors cursor-pointer"
          aria-label="Adicionar aos favoritos"
        >
          <Heart
            className={`w-4 h-4 transition-transform duration-200 hover:scale-110 ${
              isFavorite ? "fill-rose-500 text-rose-500" : ""
            }`}
          />
        </button>

        {/* Status Tags */}
        <div className="absolute top-4 left-4 flex flex-col gap-1.5 items-start">
          <span className="px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-emerald-600 text-white shadow-sm">
            {property.dealType === "VENDA" ? "Comprar" : "Alugar"}
          </span>
          <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase rounded-full bg-blue-600 text-white shadow-sm">
            Facebook Marketplace
          </span>
          {property.featured && (
            <span className="flex items-center gap-1 px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-amber-500 text-white shadow-sm">
              <Sparkles className="w-3 h-3" /> Destaque
            </span>
          )}
        </div>

        {/* Price Tag Overlay */}
        <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-md px-3.5 py-1.5 rounded-xl text-white font-semibold text-base">
          {formatPrice(property.price)}
          {property.dealType === "ALUGUEL" && (
            <span className="text-xs font-normal text-slate-300"> /mês</span>
          )}
        </div>
      </div>

      {/* Property Information */}
      <div className="p-5 flex flex-col flex-1 justify-between">
        <div>
          {/* Subheader and Category */}
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
            <span>{getTypeLabel(property.type)}</span>
            <span>{property.area} m²</span>
          </div>

          {/* Title */}
          <h3
            id={`property-title-${property.id}`}
            onClick={onSelect}
            className="font-sans font-semibold text-slate-950 text-base leading-snug group-hover:text-emerald-700 transition-colors cursor-pointer line-clamp-2 min-h-[2.75rem] mb-2"
          >
            {property.title}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1 text-slate-500 text-xs mb-4">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
            <span className="truncate">{property.neighborhood}, Teresópolis</span>
          </div>
        </div>

        <div>
          {/* Amenities Summary */}
          <div className="grid grid-cols-4 gap-2 py-3 border-t border-b border-slate-50 text-slate-600 text-xs font-medium mb-4">
            <div className="flex flex-col items-center gap-1 bg-slate-50/50 p-1.5 rounded-lg">
              <Bed className="w-3.5 h-3.5 text-slate-500" />
              <span>{property.bedrooms} Quarto{property.bedrooms !== 1 ? "s" : ""}</span>
            </div>
            <div className="flex flex-col items-center gap-1 bg-slate-50/50 p-1.5 rounded-lg">
              <Bath className="w-3.5 h-3.5 text-slate-500" />
              <span>{property.suites || property.bathrooms} Banho{property.suites || property.bathrooms !== 1 ? "s" : ""}</span>
            </div>
            <div className="flex flex-col items-center gap-1 bg-slate-50/50 p-1.5 rounded-lg">
              <Car className="w-3.5 h-3.5 text-slate-500" />
              <span>{property.parkingSpots} Vaga{property.parkingSpots !== 1 ? "s" : ""}</span>
            </div>
            <div className="flex flex-col items-center gap-1 bg-slate-50/50 p-1.5 rounded-lg">
              <Maximize2 className="w-3.5 h-3.5 text-slate-500" />
              <span>{property.area}m²</span>
            </div>
          </div>

          {/* Action Button */}
          <button
            id={`details-btn-${property.id}`}
            onClick={onSelect}
            className="w-full py-2 px-4 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-medium text-sm transition-colors border border-slate-100 hover:border-emerald-200 cursor-pointer text-center block"
          >
            Ver Detalhes
          </button>
        </div>
      </div>
    </motion.div>
  );
}
