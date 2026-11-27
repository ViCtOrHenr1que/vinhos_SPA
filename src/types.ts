export type WineType = 'tinto' | 'branco' | 'rose' | 'espumante' | 'sobremesa';

export type WineBody = 'leve' | 'medio' | 'encorpado';

export type PairingCategoryId =
  | 'carnes-vermelhas'
  | 'aves'
  | 'peixes'
  | 'massas'
  | 'queijos'
  | 'embutidos'
  | 'vegetariano'
  | 'picantes'
  | 'sobremesas';

export interface Wine {
  id: string;
  name: string;
  producer: string;
  type: WineType;
  grapes: string[];
  country: string;
  region: string;
  /** `null` para vinhos sem safra (NV), comuns em espumantes e fortificados. */
  vintage: number | null;
  alcohol: number;
  body: WineBody;
  /** Preço da taça (150 ml). `null` quando o rótulo é vendido apenas em garrafa. */
  priceGlass: number | null;
  priceBottle: number;
  /** Avaliação da casa, de 0 a 5. */
  rating: number;
  description: string;
  tastingNotes: string[];
  pairings: PairingCategoryId[];
  /** Participa do rodízio de "vinho da semana". */
  featured?: boolean;
  /** Rótulo com destaque pago por importadora/vinícola (conteúdo patrocinado). */
  sponsored?: boolean;
}

export interface PairingCategory {
  id: PairingCategoryId;
  label: string;
  tip: string;
  idealTypes: WineType[];
  idealBodies: WineBody[];
}

export interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  category: PairingCategoryId;
  vegetarian?: boolean;
}

export type EventKind = 'degustacao' | 'musica' | 'curso' | 'especial';

export type EventSchedule =
  /** Repete toda semana. `weekday`: 0 = domingo … 6 = sábado. */
  | { type: 'weekly'; weekday: number; exceptions?: string[] }
  /** Acontece em uma única data (AAAA-MM-DD). */
  | { type: 'date'; date: string };

export interface BarEvent {
  id: string;
  title: string;
  description: string;
  kind: EventKind;
  /** Horário de início no formato HH:MM. */
  time: string;
  /** `null` = entrada franca. */
  price: number | null;
  priceNote?: string;
  schedule: EventSchedule;
}

export interface EventOccurrence {
  key: string;
  date: string;
  event: BarEvent;
}

/** Turno de funcionamento em minutos desde 00:00. `close` pode passar de 1440 (após a meia-noite). */
export interface Shift {
  open: number;
  close: number;
}

/** Índice 0 = domingo … 6 = sábado. `null` = fechado. */
export type WeeklyHours = readonly (Shift | null)[];

export type Seating = 'salao' | 'varanda' | 'balcao';

export interface ReservationInput {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  people: number;
  seating: Seating;
  occasion: string;
  notes: string;
  eventId?: string;
}

export interface Reservation extends ReservationInput {
  code: string;
  createdAt: string;
}

export interface AdCreative {
  id: string;
  sponsor: string;
  headline: string;
  body: string;
  cta: string;
}
