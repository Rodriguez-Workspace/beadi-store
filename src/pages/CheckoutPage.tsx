import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { createOrder, resolveAssetUrl } from '../lib/api';
import { beadSizeLabel, formatPEN } from '../lib/format';
import {
  ECOMMERCE_LIMITS,
  validateCheckoutForm,
  type CheckoutFieldErrors,
} from '../lib/validation';
import type { OrderResponse } from '../types';

export function CheckoutPage() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartSavings,
    cartTotal,
    clearCart,
    syncCartWithServer,
    cartWarnings,
    settings,
    themeConfig,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<OrderResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (cart.length > 0) {
      syncCartWithServer();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (confirmed) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  }, [confirmed]);

  const belowMinimum = cartTotal < ECOMMERCE_LIMITS.MIN_ORDER_TOTAL_PEN;
  const aboveMaximum = cartTotal > ECOMMERCE_LIMITS.MAX_ORDER_TOTAL_PEN;
  const exceedsUnits = cartCount > ECOMMERCE_LIMITS.MAX_TOTAL_UNITS_PER_ORDER;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const validation = validateCheckoutForm({
      customerName,
      customerPhone,
      shippingAddress,
      notes,
    });

    setFieldErrors(validation);
    if (Object.keys(validation).length > 0) {
      setError('Revisa los campos marcados antes de continuar.');
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return;
    }

    if (belowMinimum) {
      setError(`El monto mínimo de compra es S/ ${ECOMMERCE_LIMITS.MIN_ORDER_TOTAL_PEN.toFixed(2)}.`);
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return;
    }
    if (aboveMaximum) {
      setError(`El monto máximo por pedido web es S/ ${ECOMMERCE_LIMITS.MAX_ORDER_TOTAL_PEN.toFixed(2)}.`);
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return;
    }
    if (exceedsUnits) {
      setError(`El máximo permitido es ${ECOMMERCE_LIMITS.MAX_TOTAL_UNITS_PER_ORDER} unidades por pedido.`);
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const response = await createOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        notes: notes.trim(),
        items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
      });
      setConfirmed(response);
      clearCart();
      window.open(response.whatsappUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo procesar tu pedido.');
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      await syncCartWithServer();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyMessage = async () => {
    if (!confirmed) return;
    await navigator.clipboard.writeText(confirmed.whatsappMessage);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  if (confirmed) {
    return (
      <div className="min-h-[80vh] bg-[var(--brand-bg)] px-4 py-8 sm:py-12">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-5 shadow-xl sm:rounded-[32px] sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366]/15 text-[#25D366]">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <span className="mt-4 rounded-full bg-[var(--brand-secondary-soft)] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--brand-secondary)]">
              Pedido registrado · {confirmed.order.orderNumber}
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-[var(--brand-ink)]">
              ¡Tu resumen está listo para WhatsApp!
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              Si no se abrió WhatsApp automáticamente, haz clic en el botón verde para enviarnos tu
              pedido.
            </p>
          </div>

          <div className="mt-6 overflow-x-auto rounded-2xl bg-[var(--brand-bg)] p-4">
            <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-[var(--brand-ink)]">
              {confirmed.whatsappMessage}
            </pre>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={confirmed.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#1EB956]"
            >
              <MessageCircle className="h-5 w-5" />
              Abrir WhatsApp ahora
              <ExternalLink className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={handleCopyMessage}
              className="flex items-center justify-center gap-2 rounded-full border border-neutral-300 px-5 py-3.5 text-sm font-bold text-[var(--brand-ink)] hover:bg-neutral-100"
            >
              <Copy className="h-4 w-4" />
              {copied ? '¡Copiado!' : 'Copiar resumen'}
            </button>
          </div>

          <div className="mt-6 text-center">
            <Link to="/" className="text-sm font-bold text-[var(--brand-primary)] hover:underline">
              Seguir viendo el catálogo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[75vh] bg-[var(--brand-bg)] py-20 text-center">
        <div className="mx-auto max-w-md rounded-3xl bg-white p-10 shadow">
          <ShoppingBag className="mx-auto mb-3 h-12 w-12 text-[var(--brand-primary)]/40" />
          <h1 className="font-display text-2xl font-bold text-[var(--brand-ink)]">
            Tu carrito está vacío
          </h1>
          <p className="mt-2 text-sm text-neutral-600">{themeConfig.checkoutEmptyText}</p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-full bg-[var(--brand-primary)] px-7 py-3 text-sm font-bold text-white"
          >
            Explorar Tienda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--brand-bg)] py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <h1 className="mb-6 font-display text-3xl font-bold text-[var(--brand-primary)] sm:text-4xl">
          Finalizar Pedido por WhatsApp
        </h1>

        {cartWarnings.length > 0 && (
          <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <div className="mb-1 flex items-center gap-2 font-bold">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Actualizamos tu carrito según el stock y límites actuales:
            </div>
            <ul className="list-disc space-y-0.5 pl-5 text-xs">
              {cartWarnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Formulario */}
          <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-4 rounded-3xl bg-white p-5 shadow-md sm:rounded-[28px] sm:p-8 lg:col-span-3"
          >
            <h2 className="font-display text-xl font-bold text-[var(--brand-secondary)]">
              1. Tus datos para el resumen
            </h2>

            {error && (
              <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                Nombre completo *
              </label>
              <input
                type="text"
                maxLength={80}
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (fieldErrors.customerName) {
                    setFieldErrors((prev) => ({ ...prev, customerName: undefined }));
                  }
                }}
                placeholder="Ej. Valeria Torres"
                className={`w-full rounded-2xl border bg-[var(--brand-bg)] px-4 py-3 text-sm outline-none ${
                  fieldErrors.customerName
                    ? 'border-rose-600'
                    : 'border-neutral-200 focus:border-[var(--brand-primary)]'
                }`}
              />
              {fieldErrors.customerName && (
                <p className="mt-1 text-xs font-semibold text-rose-700">
                  {fieldErrors.customerName}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                Tu WhatsApp / Teléfono (opcional)
              </label>
              <input
                type="tel"
                maxLength={24}
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  if (fieldErrors.customerPhone) {
                    setFieldErrors((prev) => ({ ...prev, customerPhone: undefined }));
                  }
                }}
                placeholder="Ej. +51 987 552 059"
                className={`w-full rounded-2xl border bg-[var(--brand-bg)] px-4 py-3 text-sm outline-none ${
                  fieldErrors.customerPhone
                    ? 'border-rose-600'
                    : 'border-neutral-200 focus:border-[var(--brand-primary)]'
                }`}
              />
              {fieldErrors.customerPhone && (
                <p className="mt-1 text-xs font-semibold text-rose-700">
                  {fieldErrors.customerPhone}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                Distrito / Dirección o Recojo
              </label>
              <input
                type="text"
                maxLength={200}
                value={shippingAddress}
                onChange={(e) => {
                  setShippingAddress(e.target.value);
                  if (fieldErrors.shippingAddress) {
                    setFieldErrors((prev) => ({ ...prev, shippingAddress: undefined }));
                  }
                }}
                placeholder="Ej. San Borja, Lima o recojo en taller"
                className={`w-full rounded-2xl border bg-[var(--brand-bg)] px-4 py-3 text-sm outline-none ${
                  fieldErrors.shippingAddress
                    ? 'border-rose-600'
                    : 'border-neutral-200 focus:border-[var(--brand-primary)]'
                }`}
              />
              {fieldErrors.shippingAddress && (
                <p className="mt-1 text-xs font-semibold text-rose-700">
                  {fieldErrors.shippingAddress}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="block text-xs font-bold uppercase text-neutral-600">
                  Notas adicionales (opcional)
                </label>
                <span className="text-[11px] text-neutral-400">{notes.length}/300</span>
              </div>
              <textarea
                rows={3}
                maxLength={300}
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  if (fieldErrors.notes) {
                    setFieldErrors((prev) => ({ ...prev, notes: undefined }));
                  }
                }}
                placeholder="Ej. Con argolla de llavero, envolver para regalo..."
                className={`w-full rounded-2xl border bg-[var(--brand-bg)] px-4 py-3 text-sm outline-none ${
                  fieldErrors.notes
                    ? 'border-rose-600'
                    : 'border-neutral-200 focus:border-[var(--brand-primary)]'
                }`}
              />
              {fieldErrors.notes && (
                <p className="mt-1 text-xs font-semibold text-rose-700">{fieldErrors.notes}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || belowMinimum || aboveMaximum || exceedsUnits}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-4 text-base font-extrabold text-white shadow-lg transition hover:bg-[#1EB956] disabled:cursor-not-allowed disabled:bg-neutral-300"
            >
              <MessageCircle className="h-5 w-5" />
              {submitting ? 'Generando resumen...' : 'Confirmar y enviar por WhatsApp'}
            </button>
          </form>

          {/* Resumen */}
          <div className="h-fit rounded-3xl bg-white p-5 shadow-md sm:rounded-[28px] sm:p-6 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[var(--brand-secondary)]">
                2. Resumen del pedido
              </h2>
              <span className="rounded-full bg-[var(--brand-bg)] px-2.5 py-1 text-xs font-bold text-neutral-600">
                {cartCount} / {ECOMMERCE_LIMITS.MAX_TOTAL_UNITS_PER_ORDER} u.
              </span>
            </div>

            <div className="space-y-3">
              {cart.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 border-b border-neutral-100 pb-3"
                >
                  <img
                    src={resolveAssetUrl(product.imageUrl)}
                    alt={product.name}
                    className="h-14 w-14 shrink-0 rounded-xl bg-[var(--brand-primary)] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[var(--brand-ink)]">{product.name}</p>
                    <p className="text-xs text-neutral-500">
                      {quantity} × {formatPEN(product.finalPrice, settings.currency_symbol)} ·{' '}
                      {beadSizeLabel(product.beadSize)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-extrabold text-[var(--brand-primary)]">
                    {formatPEN(product.finalPrice * quantity, settings.currency_symbol)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>{formatPEN(cartSubtotal, settings.currency_symbol)}</span>
              </div>
              {cartSavings > 0 && (
                <div className="flex justify-between font-semibold text-[var(--brand-secondary)]">
                  <span>{themeConfig.savingsLabel}</span>
                  <span>-{formatPEN(cartSavings, settings.currency_symbol)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-neutral-200 pt-3 text-lg font-extrabold text-[var(--brand-primary)]">
                <span>Total</span>
                <span>{formatPEN(cartTotal, settings.currency_symbol)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
