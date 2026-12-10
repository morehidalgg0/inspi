"use client";
import { useEffect, useRef, useState, type RefObject } from 'react';
import { flushPixel, trackInitiateCheckout } from './lib/meta-pixel';
import { GUARANTEE_DAYS, PACK_VALUE, PRODUCT, formatPrice } from './lib/product';

/** Texto único para todos los botones de compra. */
const CTA_TEXT = 'Quiero el ebook';

const GUARANTEE_LINE = `Tenés ${GUARANTEE_DAYS} días de garantía: si no te sirve, te devolvemos tu dinero.`;

/** 19900 -> "AR$ 19.900" (con espacio que no se corta). */
const ars = (amount: number) => `AR$ ${formatPrice(amount)}`;

const LEARN = [
  { icon: 'fa-lightbulb', text: 'Encontrar una idea que la gente quiera comprar' },
  { icon: 'fa-wand-magic-sparkles', text: 'Crear tu ebook con ChatGPT y diseñarlo en Canva' },
  { icon: 'fa-gears', text: 'Armar tu sistema de venta y entrega automática' },
  { icon: 'fa-bullhorn', text: 'Venderlo con Instagram y Meta Ads' },
  { icon: 'fa-chart-line', text: 'Escalar con nuevos productos y packs' },
];

const MODULES = [
  { title: 'Encontrá una idea que pueda venderse', text: 'Cómo detectar conocimientos, experiencias y problemas que se pueden convertir en un producto, y cómo validar que haya interés.' },
  { title: 'Creá tu producto con inteligencia artificial', text: 'Usar ChatGPT para acelerar la escritura y estructurar los capítulos.' },
  { title: 'Convertí tu idea en un producto profesional', text: 'Organizar y diseñar el contenido con herramientas como Canva.' },
  { title: 'Creá tu sistema de venta online', text: 'Llevar tu producto a internet para que la gente lo conozca, lo compre y lo reciba.' },
  { title: 'Aprendé a vender con Instagram', text: 'Stories, carruseles, llamadas a la acción y contenido de venta.' },
  { title: 'Descubrí cómo usar Meta Ads', text: 'Públicos, retargeting y optimización para Facebook e Instagram.' },
  { title: 'Automatizá parte del proceso', text: 'Herramientas para no responder mensajes a mano.' },
  { title: 'Aprendé a escalar', text: 'Usar tu primer producto como base para nuevas ofertas y packs.' },
];

const FOR_WHO = ['No necesitás experiencia previa', 'Sin grandes inversiones', 'Desde cualquier lugar'];

const PACK_ITEMS = [
  { name: 'Ebook «De la Idea a los Ingresos»', value: 30000 },
  { name: 'Bono 1: Páginas de venta editables', value: 18000 },
  { name: 'Bono 2: 100 prompts de ChatGPT', value: 15000 },
  { name: 'Bono 3: Mapa de Propósito', value: 12000 },
  { name: 'Bono 4: Comunidad privada', value: 10000 },
];

const FAQ = [
  {
    q: '¿Cómo y cuándo lo recibo?',
    a: 'Apenas se acredita el pago te llega por email, al correo que pusiste antes de pagar. El acceso es de por vida.',
  },
  {
    q: '¿En qué formato viene?',
    a: 'El ebook y los bonos son PDF: los leés en el celular, la tablet o la compu. Las páginas de venta editables vienen en un archivo comprimido.',
  },
  {
    q: '¿Y si no me gusta?',
    a: `${GUARANTEE_LINE} Escribinos a niikoob96@gmail.com.`,
  },
  {
    q: '¿Cómo puedo pagar?',
    a: 'Con Mercado Pago: tarjeta de crédito o débito, dinero en cuenta o los otros medios que te muestre el checkout.',
  },
  {
    q: '¿Necesito experiencia previa?',
    a: 'No. Arranca desde cero y te lleva paso a paso, aunque nunca hayas vendido nada online.',
  },
];

/** Franja de confianza. Fondo oscuro propio para que se lea sobre cualquier sección. */
function TrustStrip() {
  return (
    <div className="w-full max-w-[420px] mx-auto mt-3 rounded-xl bg-[#1E1E28] border border-white/5 px-3 py-3 text-white">
      <p className="flex items-center justify-center gap-2 text-[13px] font-semibold">
        <i className="fa-solid fa-lock text-green-400" aria-hidden="true"></i>
        Pagás con Mercado Pago
      </p>
      <p className="text-center text-[11px] text-zinc-400 mt-0.5">
        Tarjeta de crédito, débito o dinero en cuenta
      </p>
      <ul className="mt-3 grid grid-cols-3 gap-2 text-[10.5px] font-bold uppercase leading-tight tracking-wide">
        <li className="flex items-center justify-center gap-1.5 text-left">
          <i className="fa-solid fa-shield text-base text-zinc-300" aria-hidden="true"></i>
          Compra segura
        </li>
        <li className="flex items-center justify-center gap-1.5 text-left">
          <i className="fa-solid fa-trophy text-base text-zinc-300" aria-hidden="true"></i>
          Satisfacción 100% garantizada
        </li>
        <li className="flex items-center justify-center gap-1.5 text-left">
          <i className="fa-solid fa-shield-halved text-base text-zinc-300" aria-hidden="true"></i>
          {GUARANTEE_DAYS} días de garantía
        </li>
      </ul>
    </div>
  );
}

type CheckoutFormProps = {
  id: string;
  email: string;
  onEmailChange: (value: string) => void;
  onSubmit: () => void;
  loading: boolean;
  error: string;
  inputRef?: RefObject<HTMLInputElement | null>;
};

/** Email + botón de compra + franja de confianza. Se usa en el hero y en el precio. */
function CheckoutForm({ id, email, onEmailChange, onSubmit, loading, error, inputRef }: CheckoutFormProps) {
  return (
    <form
      className="w-full max-w-[420px] mx-auto"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <label htmlFor={`${id}-email`} className="sr-only">Tu email</label>
      <input
        ref={inputRef}
        id={`${id}-email`}
        type="email"
        inputMode="email"
        autoComplete="email"
        value={email}
        onChange={(e) => onEmailChange(e.target.value)}
        placeholder="Tu email (ahí te llega el ebook)"
        className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-zinc-500 text-base focus:outline-none focus:border-blue-500 transition"
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-400 font-medium">{error}</p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="mt-3 w-full bg-green-500 hover:bg-green-400 disabled:bg-zinc-700 disabled:text-zinc-400 disabled:shadow-none text-black py-4 rounded-xl font-extrabold text-lg shadow-[0_0_30px_rgba(34,197,94,0.3)] transition-colors"
      >
        {loading ? 'Redirigiendo…' : CTA_TEXT}
      </button>
      <TrustStrip />
    </form>
  );
}

function Accordion({ summary, children }: { summary: string; children: React.ReactNode }) {
  return (
    <details className="group bg-[#111] border border-white/10 rounded-xl">
      <summary className="flex items-center justify-between gap-4 cursor-pointer list-none p-5 font-semibold text-white [&::-webkit-details-marker]:hidden">
        {summary}
        <i className="fa-solid fa-chevron-down text-sm text-zinc-400 transition-transform group-open:rotate-180" aria-hidden="true"></i>
      </summary>
      <div className="px-5 pb-5 text-sm text-zinc-400 leading-relaxed">{children}</div>
    </details>
  );
}

export default function Home() {
  const [email, setEmail] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  // Para saber qué formulario mostró el error y no repetirlo en los dos.
  const [activeForm, setActiveForm] = useState<'hero' | 'precio'>('hero');
  const [showSticky, setShowSticky] = useState(false);

  const heroCtaRef = useRef<HTMLDivElement>(null);
  const pricingRef = useRef<HTMLElement>(null);

  // Botón fijo en mobile: aparece cuando ya pasaste el botón del hero y
  // desaparece mientras el bloque de precio está a la vista.
  useEffect(() => {
    const hero = heroCtaRef.current;
    const pricing = pricingRef.current;
    if (!hero || !pricing) return;

    let heroAbove = false;
    let pricingVisible = false;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) {
          heroAbove = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        } else {
          pricingVisible = entry.isIntersecting;
        }
      }
      setShowSticky(heroAbove && !pricingVisible);
    });
    observer.observe(hero);
    observer.observe(pricing);
    return () => observer.disconnect();
  }, []);

  const handleCheckout = async (form: 'hero' | 'precio') => {
    setActiveForm(form);
    setCheckoutError('');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setCheckoutError('Ingresá un email válido para recibir tu ebook.');
      return;
    }

    setCheckoutLoading(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (res.ok && data.url) {
        trackInitiateCheckout();
        // Sin esta espera el redirect cancela el request del pixel y el
        // InitiateCheckout nunca llega a Meta.
        await flushPixel();
        window.location.assign(data.url);
        return;
      }

      setCheckoutError(data.error ?? 'No pudimos iniciar el pago. Intentá de nuevo.');
    } catch {
      setCheckoutError('Falló la conexión. Revisá tu internet e intentá de nuevo.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  const formProps = (form: 'hero' | 'precio') => ({
    id: form,
    email,
    onEmailChange: setEmail,
    onSubmit: () => handleCheckout(form),
    loading: checkoutLoading && activeForm === form,
    error: activeForm === form ? checkoutError : '',
  });

  return (
    <div className="bg-[#0a0a0a] text-zinc-100 min-h-screen relative selection:bg-blue-500/30 font-sans overflow-x-hidden pb-24 md:pb-0">

      {/* Background Effects */}
      <div className="absolute w-[800px] h-[600px] top-[-200px] left-1/2 -translate-x-1/2 z-0 blur-[80px] pointer-events-none"
           style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, rgba(0,0,0,0) 60%)' }}>
      </div>

      <main className="px-5 max-w-5xl mx-auto z-10 relative">

        {/* 1. HERO */}
        <section className="flex flex-col items-center text-center pt-6 md:pt-14">
          <div className="flex items-center gap-2 font-bold text-sm tracking-tight text-zinc-300 mb-6 md:mb-10">
            <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-purple-600 rounded flex items-center justify-center text-white text-[10px]">
              <i className="fa-solid fa-bolt" aria-hidden="true"></i>
            </div>
            De la Idea a los Ingresos
          </div>

          <h1 className="text-[2.1rem] leading-[1.1] md:text-6xl font-extrabold tracking-tighter mb-4 max-w-3xl"
              style={{ background: 'linear-gradient(180deg, #FFFFFF 0%, #A1A1AA 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Convertí una idea en tu propio{' '}
            <span style={{ background: 'linear-gradient(to right, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              producto digital
            </span>{' '}
            y aprendé a venderlo
          </h1>

          <p className="text-base md:text-xl text-zinc-400 mb-6 md:mb-8">
            Creá, publicá y escalá un ebook que se venda las 24 horas.
          </p>

          <div ref={heroCtaRef} className="w-full">
            <CheckoutForm {...formProps('hero')} />
          </div>

          {/* Mockup de los libros */}
          <div className="relative mt-12 md:mt-16 w-full max-w-3xl mx-auto flex justify-center">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/30 to-purple-600/30 blur-[80px] rounded-full"></div>
            <img src="/hero_bundle.webp" width={1024} height={512} alt="Pack completo: ebook De la Idea a los Ingresos + 4 bonos" className="relative z-10 w-full h-auto drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]" />
          </div>
        </section>

        {/* 2. PRUEBA: resultados, inmediatamente debajo de los libros */}
        <section aria-labelledby="resultados-titulo" className="pt-8 pb-12 md:pb-16">
          <h2 id="resultados-titulo" className="text-xl md:text-2xl font-bold text-white text-center mb-6">
            Así se ven las ventas cuando el ebook trabaja por vos
          </h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-10">
            <img
              src="/resultados-recorte.webp"
              width={341}
              height={544}
              alt="Notificaciones de ventas en Hotmart y panel de ventas del día"
              loading="lazy"
              decoding="async"
              className="w-full max-w-[320px] md:max-w-[341px] h-auto rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            />
            <ul className="hidden md:flex flex-col gap-5 max-w-xs text-zinc-300 text-lg">
              <li className="flex gap-3"><i className="fa-solid fa-bell text-blue-400 mt-1.5" aria-hidden="true"></i>Cada venta te llega como notificación al celular.</li>
              <li className="flex gap-3"><i className="fa-solid fa-paper-plane text-blue-400 mt-1.5" aria-hidden="true"></i>La entrega es automática: no respondés mensajes a mano.</li>
              <li className="flex gap-3"><i className="fa-solid fa-repeat text-blue-400 mt-1.5" aria-hidden="true"></i>Vendés el mismo producto todas las veces que quieras.</li>
            </ul>
          </div>
        </section>

        {/* 3. QUÉ VAS A APRENDER */}
        <section className="py-12 md:py-16 border-t border-white/5">
          <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-center mb-8 text-white">
            Qué vas a aprender
          </h2>
          <ul className="max-w-xl mx-auto space-y-4 mb-8">
            {LEARN.map((item) => (
              <li key={item.text} className="flex items-center gap-4 text-zinc-200 font-medium md:text-lg">
                <span className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                  <i className={`fa-solid ${item.icon} text-blue-400`} aria-hidden="true"></i>
                </span>
                {item.text}
              </li>
            ))}
          </ul>
          <div className="max-w-xl mx-auto">
            <Accordion summary="Ver el temario completo (8 módulos)">
              <ol className="space-y-3">
                {MODULES.map((mod, i) => (
                  <li key={mod.title}>
                    <span className="text-white font-semibold">{String(i + 1).padStart(2, '0')}. {mod.title}.</span>{' '}
                    {mod.text}
                  </li>
                ))}
              </ol>
            </Accordion>
          </div>
        </section>

        {/* 4. PARA QUIÉN ES */}
        <section className="py-12 md:py-16 border-t border-white/5">
          <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-center mb-8 text-white">
            Para quién es
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto">
            {FOR_WHO.map((text) => (
              <li key={text} className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-center gap-2 font-medium text-zinc-200">
                <i className="fa-solid fa-check text-green-500" aria-hidden="true"></i> {text}
              </li>
            ))}
          </ul>
        </section>

        {/* 5. PRECIO */}
        <section id="comprar" ref={pricingRef} className="py-12 md:py-16 border-t border-white/5 scroll-mt-4">
          <div className="max-w-md mx-auto bg-gradient-to-b from-blue-900/40 to-[#0a0a0a] p-px rounded-2xl shadow-[0_0_50px_rgba(59,130,246,0.15)]">
            <div className="bg-[#0a0a0a] rounded-2xl p-6 md:p-8 text-center border border-blue-500/30">
              <h2 className="text-lg font-bold text-white mb-5">De la Idea a los Ingresos + 4 bonos</h2>

              <p className="text-sm text-zinc-500">Valor del pack {ars(PACK_VALUE)}</p>
              <p className="text-5xl font-black text-white tracking-tight my-1">Hoy {ars(PRODUCT.unitPrice)}</p>
              <p className="text-lg font-semibold text-green-400 mb-6">Te ahorrás {ars(PACK_VALUE - PRODUCT.unitPrice)}</p>

              <CheckoutForm {...formProps('precio')} />

              <p className="mt-4 text-sm text-zinc-300">{GUARANTEE_LINE}</p>

              <div className="mt-6 text-left">
                <Accordion summary="¿Qué incluye el pack?">
                  <ul className="space-y-2">
                    {PACK_ITEMS.map((item) => (
                      <li key={item.name} className="flex justify-between gap-4">
                        <span className="text-zinc-300">{item.name}</span>
                        <span className="text-zinc-500 whitespace-nowrap">{ars(item.value)}</span>
                      </li>
                    ))}
                  </ul>
                </Accordion>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FAQ */}
        <section className="py-12 md:py-16 border-t border-white/5">
          <h2 className="text-2xl md:text-4xl font-bold text-center text-white mb-8">Preguntas frecuentes</h2>
          <div className="max-w-2xl mx-auto space-y-3">
            {FAQ.map((item) => (
              <Accordion key={item.q} summary={item.q}>{item.a}</Accordion>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-white/5 py-10 text-center text-zinc-500 text-sm">
          <div className="max-w-2xl mx-auto space-y-3">
            <p>De la Idea a los Ingresos es un ebook digital de uso personal e intransferible. Está prohibida la copia, distribución o reventa del material.</p>
            <p>{GUARANTEE_LINE}</p>
            <p>Consultas y soporte: niikoob96@gmail.com</p>
            <p className="pt-4 opacity-50">&copy; 2026 De la Idea a los Ingresos. Todos los derechos reservados.</p>
          </div>
        </footer>

      </main>

      {/* Botón fijo en mobile: lleva al bloque de precio, donde está el email */}
      <div
        className={`md:hidden fixed bottom-0 inset-x-0 z-50 p-3 bg-[#0a0a0a]/90 backdrop-blur border-t border-white/10 transition-transform duration-300 ${showSticky ? 'translate-y-0' : 'translate-y-full'}`}
        aria-hidden={!showSticky}
      >
        <button
          type="button"
          tabIndex={showSticky ? 0 : -1}
          onClick={() => pricingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          className="w-full bg-green-500 hover:bg-green-400 text-black py-3.5 rounded-xl font-extrabold text-lg"
        >
          {CTA_TEXT}
        </button>
      </div>
    </div>
  );
}
