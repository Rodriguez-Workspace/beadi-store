import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildDirectWhatsappUrl } from '../lib/format';

export function Footer() {
  const { settings, themeConfig } = useStore();
  const contactUrl = buildDirectWhatsappUrl(
    settings.whatsapp_number,
    themeConfig.footerWhatsappMessage(settings.store_name)
  );

  return (
    <footer
      id="contacto"
      className="scroll-mt-20 bg-[var(--brand-secondary-dark)] pb-24 text-white transition-colors duration-300"
    >
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 md:grid-cols-3">
        <div>
          <div className="inline-flex items-center rounded-2xl bg-white px-3.5 py-2 shadow-sm">
            <img
              src="/beadi-logo.png"
              alt={settings.store_name}
              className="h-14 w-auto object-contain"
            />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            {settings.store_tagline}. {themeConfig.footerDescriptionSuffix}
          </p>
        </div>

        <div>
          <h4 className="font-display text-lg tracking-wide text-[var(--brand-accent)] uppercase">
            Tienda
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            <li>
              <a href="/#catalogo" className="hover:text-white">
                Catálogo Principal
              </a>
            </li>
            <li>
              <a href="/#mas-vendidos" className="hover:text-white">
                Más Vendidos
              </a>
            </li>
            {themeConfig.showGiftFinder && (
              <li>
                <a href="/#regalos" className="hover:text-white">
                  Buscador de Regalos
                </a>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg tracking-wide text-[var(--brand-accent)] uppercase">
            Pedidos por WhatsApp
          </h4>
          <p className="mt-3 text-sm text-white/80">{themeConfig.footerWhatsappPrompt}</p>
          <a
            href={contactUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white shadow transition hover:bg-[#1EB956]"
          >
            <MessageCircle className="h-4 w-4" />
            Escribir por WhatsApp
          </a>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} {settings.store_name} · {themeConfig.footerCopyrightLabel} ·
        Precios en Soles (PEN)
      </div>
    </footer>
  );
}
