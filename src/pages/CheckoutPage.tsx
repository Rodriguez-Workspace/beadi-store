import { CheckCircle2, Copy, ExternalLink, MessageCircle, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { createOrder, resolveAssetUrl } from '../lib/api';
import { beadSizeLabel, formatPEN } from '../lib/format';
import type { OrderResponse } from '../types';

export function CheckoutPage() {
  const { cart, cartSubtotal, cartSavings, cartTotal, clearCart, settings } = useStore();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<OrderResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    setError('');
    try {
      const response = await createOrder({
        customerName,
        customerPhone,
        shippingAddress,
        notes,
        items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
      });
      setConfirmed(response);
      clearCart();
      window.open(response.whatsappUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo procesar tu pedido.');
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
      <div className="min-h-[80vh] bg-[#F4F1EC] py-12">
        <div className="mx-auto max-w-2xl rounded-[32px] bg-white p-8 shadow-xl">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366]/15 text-[#25D366]">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <span className="mt-4 rounded-full bg-[#2E5339]/10 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2E5339]">
              Pedido registrado · {confirmed.order.orderNumber}
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-[#1E2421]">
              ¡Tu resumen está listo para WhatsApp!
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              Si no se abrió WhatsApp automáticamente, haz clic en el botón verde para enviarnos tu
              pedido al <strong>{settings.whatsapp_display}</strong>.
            </p>
          </div>

          <div className="mt-6 rounded-2xl bg-[#F4F1EC] p-4">
            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#1E2421]">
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
              className="flex items-center justify-center gap-2 rounded-full border border-neutral-300 px-5 py-3.5 text-sm font-bold text-[#1E2421] hover:bg-neutral-100"
            >
              <Copy className="h-4 w-4" />
              {copied ? '¡Copiado!' : 'Copiar resumen'}
            </button>
          </div>

          <div className="mt-6 text-center">
            <Link to="/tienda" className="text-sm font-bold text-[#B81D13] hover:underline">
              Seguir viendo el catálogo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[75vh] bg-[#F4F1EC] py-20 text-center">
        <div className="mx-auto max-w-md rounded-3xl bg-white p-10 shadow">
          <ShoppingBag className="mx-auto mb-3 h-12 w-12 text-[#B81D13]/40" />
          <h1 className="font-display text-2xl font-bold text-[#1E2421]">Tu carrito está vacío</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Agrega algunos diseños de Hama Beads navideños antes de enviar tu pedido por WhatsApp.
          </p>
          <Link
            to="/tienda"
            className="mt-6 inline-block rounded-full bg-[#B81D13] px-7 py-3 text-sm font-bold text-white"
          >
            Explorar Tienda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F1EC] py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <h1 className="mb-6 font-display text-3xl font-bold text-[#B81D13] sm:text-4xl">
          Finalizar Pedido por WhatsApp
        </h1>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Formulario */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-[28px] bg-white p-6 shadow-md lg:col-span-3 sm:p-8"
          >
            <h2 className="font-display text-xl font-bold text-[#2E5339]">
              1. Tus datos para el resumen
            </h2>

            {error && (
              <div className="rounded-2xl bg-[#B81D13]/10 px-4 py-3 text-sm font-semibold text-[#B81D13]">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                Nombre completo *
              </label>
              <input
                required
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ej. Valeria Torres"
                className="w-full rounded-2xl border border-neutral-200 bg-[#F4F1EC] px-4 py-3 text-sm outline-none focus:border-[#B81D13]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                Tu WhatsApp / Teléfono (opcional)
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Ej. +51 999 888 777"
                className="w-full rounded-2xl border border-neutral-200 bg-[#F4F1EC] px-4 py-3 text-sm outline-none focus:border-[#B81D13]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                Distrito / Dirección o Recojo
              </label>
              <input
                type="text"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Ej. San Borja, Lima o recojo en taller"
                className="w-full rounded-2xl border border-neutral-200 bg-[#F4F1EC] px-4 py-3 text-sm outline-none focus:border-[#B81D13]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-600">
                Notas adicionales (opcional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Con argolla de llavero, envolver para regalo..."
                className="w-full rounded-2xl border border-neutral-200 bg-[#F4F1EC] px-4 py-3 text-sm outline-none focus:border-[#B81D13]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-4 text-base font-extrabold text-white shadow-lg transition hover:bg-[#1EB956] disabled:opacity-60"
            >
              <MessageCircle className="h-5 w-5" />
              {submitting ? 'Generando resumen...' : 'Confirmar y enviar por WhatsApp'}
            </button>

            <p className="text-center text-xs text-neutral-500">
              Se enviará el detalle a <strong>{settings.whatsapp_display}</strong> para coordinar
              pago y entrega.
            </p>
          </form>

          {/* Resumen */}
          <div className="h-fit rounded-[28px] bg-white p-6 shadow-md lg:col-span-2">
            <h2 className="mb-4 font-display text-xl font-bold text-[#2E5339]">
              2. Resumen del pedido
            </h2>

            <div className="space-y-3">
              {cart.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3 border-b border-neutral-100 pb-3">
                  <img
                    src={resolveAssetUrl(product.imageUrl)}
                    alt={product.name}
                    className="h-14 w-14 rounded-xl object-cover bg-[#B81D13]"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#1E2421]">{product.name}</p>
                    <p className="text-xs text-neutral-500">
                      {quantity} × {formatPEN(product.finalPrice, settings.currency_symbol)} ·{' '}
                      {beadSizeLabel(product.beadSize)}
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-[#B81D13]">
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
                <div className="flex justify-between font-semibold text-[#2E5339]">
                  <span>Ahorro navideño</span>
                  <span>-{formatPEN(cartSavings, settings.currency_symbol)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-neutral-200 pt-3 text-lg font-extrabold text-[#B81D13]">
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
