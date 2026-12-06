import { MessageCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ADMIN_URL } from '../lib/api';
import { buildDirectWhatsappUrl } from '../lib/format';

export function Footer() {
  const { settings } = useStore();
  const contactUrl = buildDirectWhatsappUrl(
    settings.whatsapp_number,
    `¡Hola ${settings.store_name}! Tengo una consulta sobre los Hama Beads navideños.`
  );

  return (
    <footer id="contacto" className="scroll-mt-20 bg-[#1C3524] pb-24 text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4A968] text-[#8E170D]">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="font-display text-2xl font-bold tracking-wider lowercase">
              {settings.store_name}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            {settings.store_tagline}. Hechos a mano en Perú con cuentas Hama Mini y Midi, listos para
            decorar o regalar esta Navidad.
          </p>
        </div>

        <div>
          <h4 className="font-display text-lg tracking-wide text-[#F4A968] uppercase">
            Tienda
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            <li>
              <a href="/#catalogo" className="hover:text-white">
                Catálogo Principal
              </a>
            </li>
            <li>
              <Link to="/tienda" className="hover:text-white">
                Vista de Filtros Avanzados
              </Link>
            </li>
            <li>
              <a href="/#mas-vendidos" className="hover:text-white">
                Más Vendidos
              </a>
            </li>
            <li>
              <Link to="/tienda?onSale=true" className="hover:text-white">
                Ofertas de Temporada
              </Link>
            </li>
            <li>
              <a href={ADMIN_URL} target="_blank" rel="noreferrer" className="hover:text-white">
                Panel Administrador
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg tracking-wide text-[#F4A968] uppercase">
            Pedidos por WhatsApp
          </h4>
          <p className="mt-3 text-sm text-white/80">
            ¿Buscas un diseño navideño personalizado en Hama Beads? Escríbenos directo:
          </p>
          <a
            href={contactUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white shadow transition hover:bg-[#1EB956]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp {settings.whatsapp_display}
          </a>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} {settings.store_name} · Hama Beads Navideños · Precios en Soles
        (PEN)
      </div>
    </footer>
  );
}
