import type { AdCreative, WeeklyHours } from '../types';

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

export const BAR = {
  name: 'Taça & Terroir',
  tagline: 'Bar de vinhos · Petiscos · Música ao vivo',
  since: 2019,
  address: 'Rua das Videiras, 128 — Centro',
  email: 'contato@tacaeterroir.example',
  happyHour: 'De terça a sexta, das 17h às 19h, taças selecionadas com 20% de desconto.',
} as const;

/** Índice 0 = domingo. Sexta e sábado fecham após a meia-noite. */
export const OPENING_HOURS: WeeklyHours = [
  { open: h(16), close: h(22) }, // domingo
  null, // segunda
  { open: h(17), close: h(23, 30) }, // terça
  { open: h(17), close: h(23, 30) }, // quarta
  { open: h(17), close: h(23, 30) }, // quinta
  { open: h(17), close: h(24, 30) }, // sexta
  { open: h(17), close: h(24, 30) }, // sábado
];

/**
 * Peças publicitárias ilustrativas para os espaços de anúncio.
 * Em produção, estes espaços seriam preenchidos por uma rede de anúncios
 * ou por patrocinadores diretos.
 */
export const AD_CREATIVES: AdCreative[] = [
  {
    id: 'clube-rolha',
    sponsor: 'Clube Rolha & Cia',
    headline: 'Três rótulos por mês na sua casa',
    body: 'Assinatura de vinhos com curadoria e 15% de desconto para clientes da Taça & Terroir.',
    cta: 'Conhecer o clube',
  },
  {
    id: 'cristallo',
    sponsor: 'Taças Cristallo',
    headline: 'A taça certa muda o vinho',
    body: 'Cristais sem chumbo para tintos, brancos e espumantes. Frete grátis na primeira compra.',
    cta: 'Ver coleção',
  },
  {
    id: 'anuncie',
    sponsor: 'Taça & Terroir',
    headline: 'Anuncie para quem aprecia vinho',
    body: 'Importadoras, vinícolas e lojas: este espaço alcança milhares de enófilos da região.',
    cta: 'Falar com a gente',
  },
];
