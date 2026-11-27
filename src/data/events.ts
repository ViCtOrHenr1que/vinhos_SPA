import type { BarEvent } from '../types';

/**
 * Agenda da casa. Eventos semanais garantem que a agenda nunca fique vazia;
 * eventos com data marcada são as atrações especiais da temporada.
 */
export const EVENTS: BarEvent[] = [
  {
    id: 'jazz-e-vinho',
    title: 'Jazz & Vinho',
    description: 'Trio de jazz ao vivo no salão principal e taça de tinto da casa em dobro até as 21h.',
    kind: 'musica',
    time: '20:00',
    price: 25,
    priceNote: 'couvert artístico',
    schedule: { type: 'weekly', weekday: 4, exceptions: ['2026-12-24', '2026-12-31'] },
  },
  {
    id: 'degustacao-as-cegas',
    title: 'Degustação às cegas',
    description:
      'Quatro rótulos servidos com a garrafa coberta. Tente descobrir a uva, o país e a safra junto com o nosso sommelier.',
    kind: 'degustacao',
    time: '17:30',
    price: 120,
    priceNote: 'por pessoa, 16 lugares',
    schedule: { type: 'weekly', weekday: 6 },
  },
  {
    id: 'domingo-de-bossa',
    title: 'Domingo de Bossa',
    description: 'Voz e violão no fim de tarde, com espumante em taça a preço especial.',
    kind: 'musica',
    time: '17:00',
    price: null,
    schedule: { type: 'weekly', weekday: 0 },
  },
  {
    id: 'noite-do-porto',
    title: 'Noite do Vinho do Porto',
    description:
      'Vertical de Portos Tawny de 10, 20 e 30 anos harmonizados com queijos da Serra da Estrela e doces conventuais.',
    kind: 'degustacao',
    time: '20:00',
    price: 180,
    priceNote: 'por pessoa',
    schedule: { type: 'date', date: '2026-12-05' },
  },
  {
    id: 'ceia-harmonizada',
    title: 'Ceia de fim de ano harmonizada',
    description: 'Menu de cinco tempos criado pela nossa chef, com um vinho escolhido para cada prato.',
    kind: 'especial',
    time: '20:30',
    price: 290,
    priceNote: 'por pessoa, vinhos inclusos',
    schedule: { type: 'date', date: '2026-12-19' },
  },
  {
    id: 'reveillon-espumantes',
    title: 'Réveillon de Espumantes',
    description: 'Virada do ano com DJ, open de espumantes brasileiros e petiscos volantes.',
    kind: 'especial',
    time: '21:00',
    price: 350,
    priceNote: 'por pessoa',
    schedule: { type: 'date', date: '2026-12-31' },
  },
  {
    id: 'curso-degustacao',
    title: 'Curso básico de degustação',
    description:
      'Aprenda a observar, cheirar e provar vinhos como um profissional. Dois encontros, apostila e oito rótulos incluídos.',
    kind: 'curso',
    time: '17:00',
    price: 390,
    priceNote: 'curso completo',
    schedule: { type: 'date', date: '2027-01-16' },
  },
  {
    id: 'festival-roses',
    title: 'Festival de Rosés de Verão',
    description: 'Dez rosés de diferentes países servidos na varanda, com DJ e menu de petiscos do mar.',
    kind: 'especial',
    time: '17:00',
    price: 95,
    priceNote: 'pulseira com 5 taças',
    schedule: { type: 'date', date: '2027-02-06' },
  },
];
