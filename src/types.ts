export enum PropertyType {
  CASA = "CASA",
  APARTAMENTO = "APARTAMENTO",
  COBERTURA = "COBERTURA",
  TERRENO = "TERRENO",
  CHALE = "CHALE"
}

export enum DealType {
  VENDA = "VENDA",
  ALUGUEL = "ALUGUEL"
}

export interface Property {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  dealType: DealType;
  price: number;
  condoFee?: number;
  iptu?: number;
  neighborhood: string;
  address: string;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parkingSpots: number;
  area: number; // in m²
  features: string[];
  images: string[];
  agencyId: string;
  featured: boolean;
  createdAt: string;
  officialUrl?: string; // URL from grupoleandrorodrigues.com.br or Instagram @leandrorimoveis
}

export interface Agency {
  id: string;
  name: string;
  logo: string;
  rating: number;
  reviewsCount: number;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  description: string;
  specialties: string[];
  agents: {
    name: string;
    role: string;
    avatar: string;
  }[];
}

export interface NeighborhoodInfo {
  name: string;
  description: string;
  atmosphere: "quiet" | "vibrant" | "nature" | "noble" | "family";
  averagePricePerSqm: number;
  safetyRating: number; // 1-5
  greeneryRating: number; // 1-5
  highlights: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface AmortizationRow {
  period: number;
  installment: number;
  interest: number;
  amortization: number;
  balance: number;
}

export interface BuyerLead {
  id: string;
  name: string;
  source: "google" | "facebook";
  sourceDetail: string;
  searchQuery: string;
  targetPropertyType: PropertyType | "QUALQUER";
  dealType: DealType;
  preferredNeighborhood: string;
  budget: number;
  timestamp: string;
  matchedPropertyIds: string[];
  status: "novo" | "contatado" | "visita_agendada";
  phone: string;
  email: string;
}

