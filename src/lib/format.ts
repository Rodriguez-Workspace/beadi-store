export function formatPEN(amount: number, symbol = 'S/'): string {
  return `${symbol} ${amount.toFixed(2)}`;
}

export function beadSizeLabel(size: string): string {
  return size === 'MINI' ? 'Mini 2.6mm' : 'Midi 5mm';
}

export function productTypeLabel(type: string, isChristmas = false): string {
  if (type === 'DIY_KIT') return 'Kit DIY';
  if (type === 'PACK') return isChristmas ? 'Pack Navideño' : 'Pack / Combo';
  return 'Figura Terminada';
}

export function audienceLabel(audience: string): string {
  if (audience === 'KIDS') return 'Niños y Fans';
  if (audience === 'ADULTS') return 'Adultos / Hogar';
  return 'Para Todos';
}

export function buildDirectWhatsappUrl(
  whatsappNumber: string,
  text: string
): string {
  const digits = whatsappNumber.replace(/[^\d]/g, '') || '51987552059';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
