export const ECOMMERCE_LIMITS = {
  MAX_QTY_PER_ITEM: 20,
  MAX_CART_DISTINCT_ITEMS: 25,
  MAX_TOTAL_UNITS_PER_ORDER: 50,
  MIN_ORDER_TOTAL_PEN: 5,
  MAX_ORDER_TOTAL_PEN: 5000,
} as const;

export interface CheckoutFormValues {
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  notes: string;
}

export type CheckoutFieldErrors = Partial<Record<keyof CheckoutFormValues, string>>;

export function validateCheckoutForm(values: CheckoutFormValues): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {};

  const name = values.customerName.trim();
  if (!name) {
    errors.customerName = 'Ingresa tu nombre completo.';
  } else if (name.length < 2 || name.length > 80) {
    errors.customerName = 'El nombre debe tener entre 2 y 80 caracteres.';
  } else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü'.,\-\s]+$/.test(name)) {
    errors.customerName = 'El nombre solo puede contener letras y espacios.';
  } else if ((name.match(/[A-Za-zÁÉÍÓÚáéíóúÑñÜü]/g) || []).length < 2) {
    errors.customerName = 'Ingresa al menos 2 letras en tu nombre.';
  }

  const phone = values.customerPhone.trim();
  if (phone) {
    const digits = phone.replace(/[^\d]/g, '');
    if (!/^[+\d\s()-]{7,24}$/.test(phone) || digits.length < 9 || digits.length > 15) {
      errors.customerPhone = 'Teléfono inválido (ej. +51 987 552 059 o 987654321).';
    } else if (!phone.startsWith('+') && digits.length === 9 && !digits.startsWith('9')) {
      errors.customerPhone = 'Un celular peruano de 9 dígitos debe iniciar con 9.';
    } else if (digits.startsWith('51') && digits.length === 11 && digits[2] !== '9') {
      errors.customerPhone = 'El número con +51 debe corresponder a un celular válido (9...).';
    }
  }

  const address = values.shippingAddress.trim();
  if (address && (address.length < 4 || address.length > 200)) {
    errors.shippingAddress = 'La dirección o punto de entrega debe tener entre 4 y 200 caracteres.';
  }

  const notes = values.notes.trim();
  if (notes.length > 300) {
    errors.notes = 'Las notas no pueden superar los 300 caracteres.';
  }

  return errors;
}
