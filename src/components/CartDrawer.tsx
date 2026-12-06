import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { resolveAssetUrl } from '../lib/api';
import { beadSizeLabel, formatPEN } from '../lib/format';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    cartTotal,
    cartSavings,
    settings,
  } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-[#F4F1EC] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-[#B81D13] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#F4A968]" />
            <h2 className="font-display text-xl tracking-wide uppercase">Tu Carrito beadi</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="rounded-full bg-white/15 p-1.5 transition hover:bg-white/25"
            aria-label="Cerrar carrito"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#B81D13] shadow">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="text-base font-bold text-[#1E2421]">Tu carrito está vacío</p>
              <p className="mt-1 max-w-xs text-sm text-neutral-600">
                Explora nuestros adornos y kits de Hama Beads navideños para armar tu pedido.
              </p>
              <Link
                to="/tienda"
                onClick={() => setCartOpen(false)}
                className="mt-5 rounded-full bg-[#2E5339] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#23412C]"
              >
                Ir a la Tienda
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex gap-3 rounded-2xl bg-white p-3 shadow-xs border border-neutral-200/70"
                >
                  <img
                    src={resolveAssetUrl(product.imageUrl)}
                    alt={product.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover bg-[#B81D13]"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/producto/${product.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="text-sm font-bold text-[#1E2421] hover:text-[#B81D13]"
                        >
                          {product.name}
                        </Link>
                        <p className="text-xs text-neutral-500">
                          Hama {beadSizeLabel(product.beadSize)} · Stock: {product.stock}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="text-neutral-400 hover:text-[#B81D13]"
                        aria-label="Eliminar producto"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-full bg-[#F4F1EC] px-2 py-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-neutral-700 shadow-xs hover:text-[#B81D13]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-neutral-700 shadow-xs hover:text-[#2E5339]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-extrabold text-[#B81D13]">
                        {formatPEN(product.finalPrice * quantity, settings.currency_symbol)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-neutral-200 bg-white p-5">
            {cartSavings > 0 && (
              <div className="mb-1 flex justify-between text-xs font-semibold text-[#2E5339]">
                <span>Ahorro navideño</span>
                <span>-{formatPEN(cartSavings, settings.currency_symbol)}</span>
              </div>
            )}
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold text-neutral-700">Total estimado</span>
              <span className="text-xl font-extrabold text-[#B81D13]">
                {formatPEN(cartTotal, settings.currency_symbol)}
              </span>
            </div>

            <Link
              to="/checkout"
              onClick={() => setCartOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#1EB956]"
            >
              <MessageCircle className="h-5 w-5" />
              Pedir por WhatsApp
            </Link>
            <p className="mt-2 text-center text-[11px] text-neutral-500">
              Te llevaremos a WhatsApp ({settings.whatsapp_display}) con el resumen listo.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
