import type { StoreTheme } from '../types';

export interface ThemeConfig {
  id: StoreTheme;
  isChristmas: boolean;
  showSnow: boolean;
  showSanta: boolean;
  showGiftFinder: boolean;
  pageTitle: string;
  heroBadgeSuffix: string;
  heroTitle: string;
  heroSubtitle: string;
  heroSearchPlaceholder: string;
  catalogHeading: string;
  emptyCatalogTitle: string;
  emptyCatalogSubtitle: string;
  emptyFilterSubtitle: string;
  bestSellersSubtitle: string;
  packLabel: string;
  cartEmptyText: string;
  checkoutEmptyText: string;
  savingsLabel: string;
  footerDescriptionSuffix: string;
  footerWhatsappPrompt: string;
  footerWhatsappMessage: (storeName: string) => string;
  footerCopyrightLabel: string;
  searchPlaceholder: string;
}

const NONE_CONFIG: ThemeConfig = {
  id: 'NONE',
  isChristmas: false,
  showSnow: false,
  showSanta: false,
  showGiftFinder: false,
  pageTitle: 'beadi — Hama Beads',
  heroBadgeSuffix: 'Creaciones en Hama Beads',
  heroTitle: 'ARTE EN HAMA BEADS',
  heroSubtitle: 'Diseños artesanales, llaveros, figuras y kits DIY hechos a mano en Perú.',
  heroSearchPlaceholder: '¿Qué diseño buscas? Ej. llavero, figura, kit DIY...',
  catalogHeading: 'Catálogo de Hama Beads',
  emptyCatalogTitle: 'Próximamente nuevos diseños',
  emptyCatalogSubtitle:
    'Estamos preparando nuestro catálogo de Hama Beads. ¡Vuelve pronto o explora nuestras colecciones!',
  emptyFilterSubtitle:
    'Prueba quitando algún filtro para explorar todos nuestros diseños en Hama Beads.',
  bestSellersSubtitle: 'Los diseños favoritos de nuestra comunidad en Hama Beads',
  packLabel: 'Pack / Combo',
  cartEmptyText: 'Explora nuestras figuras, llaveros y kits de Hama Beads para armar tu pedido.',
  checkoutEmptyText:
    'Agrega algunos diseños de Hama Beads antes de enviar tu pedido por WhatsApp.',
  savingsLabel: 'Descuento',
  footerDescriptionSuffix:
    'Hechos a mano en Perú con cuentas Hama Mini y Midi, listos para coleccionar, decorar o regalar.',
  footerWhatsappPrompt: '¿Buscas un diseño personalizado en Hama Beads? Escríbenos directo:',
  footerWhatsappMessage: (storeName: string) =>
    `¡Hola ${storeName}! Tengo una consulta sobre sus diseños en Hama Beads.`,
  footerCopyrightLabel: 'Hama Beads',
  searchPlaceholder: 'Ej. llavero, figura, kit DIY, pack...',
};

const CHRISTMAS_CONFIG: ThemeConfig = {
  id: 'CHRISTMAS',
  isChristmas: true,
  showSnow: true,
  showSanta: true,
  showGiftFinder: true,
  pageTitle: 'beadi — Hama Beads Navideños',
  heroBadgeSuffix: 'Tienda Navideña de Hama Beads',
  heroTitle: 'FELIZ NAVIDAD',
  heroSubtitle: '',
  heroSearchPlaceholder: '¿Qué diseño buscas? Ej. reno, corona, kit...',
  catalogHeading: 'Catálogo Navideño de Hama Beads',
  emptyCatalogTitle: 'Próximamente nuevos diseños navideños',
  emptyCatalogSubtitle:
    'Estamos preparando nuestro catálogo de Hama Beads. ¡Vuelve pronto o explora nuestras colecciones!',
  emptyFilterSubtitle:
    'Prueba quitando algún filtro para explorar todos los Hama Beads navideños.',
  bestSellersSubtitle: 'Los favoritos en Hama Beads para tu árbol y regalos navideños',
  packLabel: 'Pack Navideño',
  cartEmptyText: 'Explora nuestros adornos y kits de Hama Beads navideños para armar tu pedido.',
  checkoutEmptyText:
    'Agrega algunos diseños de Hama Beads navideños antes de enviar tu pedido por WhatsApp.',
  savingsLabel: 'Ahorro navideño',
  footerDescriptionSuffix:
    'Hechos a mano en Perú con cuentas Hama Mini y Midi, listos para decorar o regalar esta Navidad.',
  footerWhatsappPrompt:
    '¿Buscas un diseño navideño personalizado en Hama Beads? Escríbenos directo:',
  footerWhatsappMessage: (storeName: string) =>
    `¡Hola ${storeName}! Tengo una consulta sobre los Hama Beads navideños.`,
  footerCopyrightLabel: 'Hama Beads Navideños',
  searchPlaceholder: 'Ej. corona, llavero, reno, kit DIY...',
};

export function getThemeConfig(theme: StoreTheme | string | undefined): ThemeConfig {
  return theme === 'CHRISTMAS' ? CHRISTMAS_CONFIG : NONE_CONFIG;
}
