"use client";
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { flushPixel, trackInitiateCheckout, trackViewContent } from './lib/meta-pixel';
import { PRODUCT, formatPrice, isLaunchPriceActive } from './lib/product';

/** Mensajes de compradores del ebook, textuales, publicados con su permiso. */
const TESTIMONIALS = [
  {
    name: 'Cande',
    text: 'Te soy sincera… pensé que no iba a poder. Nunca había vendido nada online y me daba miedo perder plata. Pero seguí el paso a paso de tu ebook y ¡vendí mi primer PDF en menos de una semana! Gracias por hacerlo tan claro 🙌',
  },
  {
    name: 'Daniel',
    text: 'Ya había gastado en cursos que al final eran puro relleno. Con tu guía fue distinto: todo práctico, al grano. Armé mi primer producto en 3 días y en el primer mes hice 12 ventas. Me devolviste la motivación, gracias de corazón.',
  },
  {
    name: 'Morena',
    text: 'No te imaginás lo que me ayudó este ebook. Más allá de las ventas, me cambió la cabeza. Hoy siento que mi conocimiento vale y que puedo vivir de esto. Ya no estoy atado a un trabajo que no me gustaba. Te agradezco de verdad 🙏',
  },
];

/** Preguntas de identificación debajo del mockup del hero. */
const IDENTIFICATION_QUESTIONS = [
  {
    text: '¿Tenés un ebook o querés crear uno, pero no sabés cómo venderlo ni por dónde empezar?',
    card: 'bg-gradient-to-r from-blue-50 to-white border-blue-200 border-l-blue-500',
    icon: 'bg-blue-500',
    accent: 'text-blue-700',
  },
  {
    text: '¿Estás cansada/o de ver cursos que te dan vueltas y querés una guía práctica, clara y directa que puedas aplicar hoy mismo?',
    card: 'bg-gradient-to-r from-blue-50 to-white border-blue-200 border-l-blue-500',
    icon: 'bg-blue-500',
    accent: 'text-blue-700',
  },
  {
    text: '¿Querés lanzar tu tienda digital, automatizar la entrega y que tu ebook esté disponible 24/7 sin depender de Instagram o WhatsApp?',
    card: 'bg-gradient-to-r from-blue-50 to-white border-blue-200 border-l-blue-500',
    icon: 'bg-blue-500',
    accent: 'text-blue-700',
  },
];

export default function Home() {
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [email, setEmail] = useState('');
  // Se calcula en el navegador: la página se genera una sola vez al publicar,
  // así que la fecha del servidor quedaría congelada.
  const [launchActive, setLaunchActive] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  // Ventana de compra rápida que abre el botón del hero.
  const [buyModalOpen, setBuyModalOpen] = useState(false);

  useEffect(() => {
    if (!buyModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBuyModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [buyModalOpen]);

  useEffect(() => {
    setLaunchActive(isLaunchPriceActive());
  }, []);

  // Barra de compra en celular: aparece al pasar el hero y se esconde
  // mientras se ve la caja de compra o el CTA final, para no taparlos.
  useEffect(() => {
    const hero = document.getElementById('hero');
    const targets = ['pricing', 'cta-final']
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!hero) return;

    const visible = new Map<Element, boolean>();
    const update = () => {
      const heroVisible = visible.get(hero) ?? true;
      const buyBoxVisible = targets.some((t) => visible.get(t));
      setShowStickyBar(!heroVisible && !buyBoxVisible);
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => visible.set(e.target, e.isIntersecting));
      update();
    });
    [hero, ...targets].forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // ViewContent en cada visita a la landing: Meta lo usa para aprender quién mira el producto.
  useEffect(() => {
    trackViewContent();
  }, []);

  const handleCheckout = async () => {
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
        window.location.href = data.url;
        return;
      }

      setCheckoutError(data.error ?? 'No pudimos iniciar el pago. Intentá de nuevo.');
    } catch {
      setCheckoutError('Falló la conexión. Revisá tu internet e intentá de nuevo.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="bg-[#F8F7FF] text-slate-800 min-h-screen relative selection:bg-blue-200 font-sans overflow-x-hidden">
      
      {/* Background Effects */}
      <div className="absolute w-[800px] h-[600px] top-[-200px] left-1/2 -translate-x-1/2 z-0 blur-[80px]"
           style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.18) 0%, rgba(255,255,255,0) 60%)' }}>
      </div>

      <main className="pt-6 lg:pt-10 pb-28 md:pb-20 px-6 max-w-5xl mx-auto z-10 relative">
        
        {/* HERO SECTION */}
        <section id="hero" className="flex flex-col items-center text-center mb-16 md:mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-500/30 bg-blue-50 text-sm font-semibold text-blue-700 mb-6">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            DE LA IDEA A LOS INGRESOS
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tighter mb-6 md:mb-8 leading-[1.1]"
              style={{ background: 'linear-gradient(180deg, #0F172A 0%, #475569 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Convertí una idea en tu propio <br className="hidden md:block" /> 
            <span style={{ background: 'linear-gradient(to right, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              producto digital 
            </span> y aprendé a venderlo
          </h1>
          
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-8 md:mb-12 font-light leading-relaxed">
            Un sistema paso a paso para crear tu primer producto digital, publicarlo y <strong className="text-slate-900 font-medium">comenzar a generar ingresos</strong> con él.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 mb-8 md:mb-14 w-full max-w-3xl text-sm font-medium text-slate-700">
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex items-center justify-center gap-2">
              <i className="fa-solid fa-check text-green-500"></i> No necesitás ser experto en tecnología.
            </div>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex items-center justify-center gap-2">
              <i className="fa-solid fa-check text-green-500"></i> No necesitás tener una gran audiencia.
            </div>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex items-center justify-center gap-2">
              <i className="fa-solid fa-check text-green-500"></i> No necesitás un negocio enorme.
            </div>
          </div>

          <p className="text-lg md:text-xl font-medium text-slate-900 mb-8 md:mb-16">Solo necesitás una idea y saber cómo transformarla en algo que otras personas quieran comprar.</p>
          
          {/* Main Book Mockup */}
          <div className="relative mb-8 md:mb-16 group w-full max-w-4xl mx-auto flex justify-center">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/25 to-purple-400/25 blur-[80px] rounded-full"></div>
            <img src="/hero_bundle.webp" alt="Pack Completo Ebook + Bonos" className="relative z-10 w-full drop-shadow-[0_20px_40px_rgba(15,23,42,0.18)] transition-transform duration-700 hover:scale-105" />
          </div>

          <button
            type="button"
            onClick={() => {
              setCheckoutError('');
              setBuyModalOpen(true);
            }}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-500 hover:to-purple-500 hover:scale-105 transition-all px-10 py-5 rounded-full font-bold tracking-wide text-lg shadow-[0_0_30px_rgba(59,130,246,0.3)] w-full sm:w-auto">
            QUIERO CREAR MI PRODUCTO DIGITAL
          </button>
        </section>

        {/* PAIN POINTS */}
        <section className="py-20 border-t border-slate-200">
          <div className="text-center mb-12">
            <h2 className="section-title text-3xl md:text-5xl font-bold tracking-tight mb-6 text-slate-900">
              ¿Y SI ESO QUE SABÉS PUDIERA CONVERTIRSE EN <span className="title-accent">INGRESOS</span>?
            </h2>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto">
              Quizás tenés conocimientos, experiencia, una habilidad o simplemente una idea que hace tiempo querés desarrollar. Pero no sabés:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-4 bg-white shadow-sm p-8 rounded-2xl border border-slate-200">
              {['Por dónde empezar.', 'Qué producto crear.', 'Cómo diseñarlo.', 'Cómo venderlo.', 'Cómo conseguir compradores.'].map((punto, i) => (
                <div key={i} className="flex items-center gap-4 text-slate-700 font-medium text-lg">
                  <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-xmark text-red-500"></i>
                  </div>
                  {punto}
                </div>
              ))}
            </div>
            <div className="text-center md:text-left">
              <h3 className="text-3xl font-bold text-slate-900 mb-6 leading-tight">
                <span className="text-blue-600">De la Idea a los Ingresos</span> fue creado para mostrarte el proceso completo, paso a paso.
              </h3>
              <p className="text-slate-600 text-lg leading-relaxed">
                Desde encontrar una idea hasta crear, publicar y comenzar a vender tu propio producto digital.
              </p>
            </div>
          </div>
        </section>

        {/* IDENTIFICACIÓN + RESULTADOS */}
        <section className="py-20 border-t border-slate-200">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="section-title text-2xl md:text-4xl font-bold text-slate-900 leading-snug mb-12 tracking-tight">
              🚀 Con IA, automatización y plantillas listas, <span className="title-accent">VAS A CONSTRUIR</span> tu primer producto digital desde cero, con el mismo sistema que usan quienes ya venden PDFs.
            </h2>

            <ul className="space-y-4 mb-10 text-left">
              {IDENTIFICATION_QUESTIONS.map((q) => {
                // Separa la primera frase (hasta la coma) para resaltarla en color.
                const cut = q.text.indexOf(',');
                const lead = cut > 0 ? q.text.slice(0, cut + 1) : q.text;
                const rest = cut > 0 ? q.text.slice(cut + 1) : '';
                return (
                  <li key={q.text} className={`${q.card} border border-l-4 shadow-sm rounded-2xl p-5 flex items-start gap-4 text-slate-700 text-lg leading-relaxed transition-transform hover:-translate-y-0.5`}>
                    <span className={`${q.icon} w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm`} aria-hidden="true">✨</span>
                    <span><strong className={`${q.accent} font-bold`}>{lead}</strong>{rest}</span>
                  </li>
                );
              })}
            </ul>

            <p className="text-lg md:text-xl text-slate-700 leading-relaxed">
              ¡Si respondiste «sí» a cualquiera de estas preguntas, tengo excelentes noticias para vos! Estás a punto de descubrir <strong className="text-slate-900 font-bold">LA FORMA MÁS SIMPLE Y PRÁCTICA DE CREAR TU PRODUCTO Y DEJARLO VENDIÉNDOSE.</strong> ⬇️
            </p>
          </div>

          <div className="mt-12 -mx-6 xl:-mx-28 text-center">
            <img
              src="/resultados.webp"
              alt="Capturas de ventas: panel de ventas y notificaciones de pagos"
              width={2453}
              height={950}
              loading="lazy"
              className="w-full h-auto drop-shadow-[0_20px_40px_rgba(15,23,42,0.15)]"
            />
            <p className="text-xs text-slate-500 mt-4">
              Los resultados dependen de cada persona.
            </p>
          </div>
        </section>

        {/* TESTIMONIOS */}
        <section id="testimonios" aria-labelledby="testimonios-titulo" className="py-20 border-t border-slate-200">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-blue-700 uppercase tracking-widest mb-3">Testimonios</p>
            <h2 id="testimonios-titulo" className="section-title text-3xl md:text-5xl font-bold tracking-tight text-slate-900">
              Lo que dicen quienes <span className="title-accent">ya lo leyeron</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="bg-white shadow-sm border border-slate-200 rounded-2xl p-6 flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shrink-0" aria-hidden="true">
                    {t.name[0]}
                  </div>
                  <div>
                    <figcaption className="font-bold text-slate-900">{t.name}</figcaption>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      <i className="fa-brands fa-whatsapp text-green-600" aria-hidden="true"></i>
                      Compró el ebook · por WhatsApp
                    </p>
                  </div>
                </div>
                <blockquote className="relative bg-[#E7FBE9] text-slate-800 rounded-2xl rounded-tl-sm px-4 py-3 leading-relaxed">
                  {t.text}
                </blockquote>
              </figure>
            ))}
          </div>

          <p className="text-center text-xs text-slate-500 mt-6">
            Mensajes reales de compradores, compartidos con su permiso. Los resultados dependen de cada persona.
          </p>

          <div className="text-center mt-10">
            <Link href="#pricing" className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-500 hover:to-purple-500 transition-all px-8 py-4 rounded-full font-bold tracking-wide shadow-[0_0_30px_rgba(59,130,246,0.3)]">
              QUIERO EL PACK POR ${formatPrice(PRODUCT.unitPrice)} ARS
            </Link>
          </div>
        </section>

        {/* MODULES */}
        <section id="modulos" className="py-20 border-t border-slate-200">
          <h2 className="section-title text-3xl md:text-5xl font-bold tracking-tight text-center mb-16 text-slate-900">
            ¿QUÉ VAS A <span className="title-accent">APRENDER</span>?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { num: '01', title: 'ENCONTRÁ UNA IDEA QUE PUEDA VENDERSE', text: 'Aprendé a identificar conocimientos, experiencias y problemas que pueden transformarse en un producto digital. Vas a conocer un método práctico para validar si existe interés.' },
              { num: '02', title: 'CREÁ TU PRODUCTO CON INTELIGENCIA ARTIFICIAL', text: 'Descubrí cómo utilizar herramientas como ChatGPT para acelerar la creación de tu ebook. Aprendé a estructurar capítulos y transformar tus conocimientos.' },
              { num: '03', title: 'CONVERTÍ TU IDEA EN UN PRODUCTO PROFESIONAL', text: 'No alcanza con tener información. Aprendé a organizarla y diseñarla. Conocerás herramientas como Canva para darle una presentación profesional.' },
              { num: '04', title: 'CREÁ TU SISTEMA DE VENTA ONLINE', text: 'Aprendé cómo llevar tu producto a Internet y crear un sistema que permita que las personas puedan conocerlo, comprarlo y recibirlo digitalmente.' },
              { num: '05', title: 'APRENDÉ A VENDER CON INSTAGRAM', text: 'Descubrí cómo utilizar Instagram para presentar tu producto. Ideas para: Stories, Carruseles, Llamadas a la acción y Contenido de venta.' },
              { num: '06', title: 'DESCUBRÍ CÓMO UTILIZAR META ADS', text: 'Cuando quieras ir más allá del alcance orgánico, vas a conocer los fundamentos para publicidad en Facebook e Instagram: Públicos, Retargeting y Optimización.' },
              { num: '07', title: 'AUTOMATIZÁ PARTE DEL PROCESO', text: 'La idea no es estar respondiendo mensajes manualmente. Descubrí herramientas que automatizan tu sistema de ventas.' },
              { num: '08', title: 'APRENDÉ A ESCALAR', text: 'El objetivo no termina ahí. Descubrí cómo utilizar tu primer producto como punto de partida para desarrollar nuevas ofertas y packs.' },
            ].map((mod, i) => (
              <div key={i} className="bg-white shadow-sm p-8 rounded-2xl border border-slate-200 hover:border-blue-500/30 transition-colors group">
                <div className="text-blue-600 font-black text-4xl mb-4 opacity-50 group-hover:opacity-100 transition-opacity">{mod.num}</div>
                <h4 className="text-xl font-bold text-slate-900 mb-3 tracking-wide">{mod.title}</h4>
                <p className="text-slate-600 text-sm leading-relaxed">{mod.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* BONUSES */}
        <section id="bonos" className="py-20 border-t border-slate-200 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-purple-100/70 to-transparent"></div>
          <div className="text-center mb-16 relative z-10">
            <h2 className="section-title text-3xl md:text-5xl font-bold tracking-tight text-slate-900 mb-6">PERO ESTO <span className="title-accent">NO ES TODO…</span></h2>
            <p className="text-xl text-slate-700 max-w-2xl mx-auto">
              Al adquirir «De la Idea a los Ingresos», recibís <strong className="text-purple-700">4 bonos extra de regalo</strong>.
            </p>
            <div className="mt-6 inline-block bg-purple-100 border border-purple-200 text-purple-800 px-6 py-2 rounded-full font-semibold">
              Incluidos en tu compra, sin costo extra.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
            {/* Bono 1 with image */}
            <div className="bg-white shadow-sm p-8 rounded-2xl border border-purple-500/20 flex flex-col md:flex-row gap-6 md:col-span-2 items-center">
              <div className="flex-1">
                <div className="bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-4 inline-block">BONO #1</div>
                <h4 className="text-2xl font-bold text-slate-900 mb-2">Páginas de venta editables.</h4>
                <p className="text-slate-600 text-sm">Diseños probados y listos para usar, para que publiques tu ebook de manera profesional y comiences a vender más rápido.</p>
              </div>
              <div className="w-full md:w-1/3 flex justify-center">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 shadow-xl transform rotate-3 hover:rotate-0 transition-transform duration-300">
                  <img src="/bono1.jpg" alt="Páginas editables" className="w-full max-w-[200px] rounded-lg" />
                </div>
              </div>
            </div>

            {/* Bono 2 with image (Mirrored) */}
            <div className="bg-white shadow-sm p-8 rounded-2xl border border-purple-500/20 flex flex-col md:flex-row-reverse gap-6 md:col-span-2 items-center">
              <div className="flex-1">
                <div className="bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-4 inline-block">BONO #2</div>
                <h4 className="text-2xl font-bold text-slate-900 mb-2">100 Prompts de ChatGPT.</h4>
                <p className="text-slate-600 text-sm">Accedé a una lista de comandos listos para crear, automatizar y vender ebooks en minutos con inteligencia artificial.</p>
              </div>
              <div className="w-full md:w-1/3 flex justify-center">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 shadow-xl transform -rotate-3 hover:rotate-0 transition-transform duration-300">
                  <img src="/bono2.jpg" alt="100 Prompts ChatGPT" className="w-full max-w-[200px] rounded-lg" />
                </div>
              </div>
            </div>
            
            {/* Bono 3 with image (Right) */}
            <div className="bg-white shadow-sm p-8 rounded-2xl border border-purple-500/20 flex flex-col md:flex-row gap-6 md:col-span-2 items-center">
              <div className="flex-1">
                <div className="bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-4 inline-block">BONO #3</div>
                <h4 className="text-2xl font-bold text-slate-900 mb-2">Mapa de Propósito.</h4>
                <p className="text-slate-600 text-sm">Un workbook práctico para descubrir tu verdadero “por qué”, alinear tu talento con tu negocio digital y tener claridad sobre el camino que querés construir.</p>
              </div>
              <div className="w-full md:w-1/3 flex justify-center">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 shadow-xl transform rotate-3 hover:rotate-0 transition-transform duration-300">
                  <img src="/bono3.webp" alt="Mapa de Propósito" className="w-full max-w-[200px] rounded-lg" />
                </div>
              </div>
            </div>

            {/* Bono 4 with image (Left/Mirrored) */}
            <div className="bg-white shadow-sm p-8 rounded-2xl border border-purple-500/20 flex flex-col md:flex-row-reverse gap-6 md:col-span-2 items-center">
              <div className="flex-1">
                <div className="bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-4 inline-block">BONO #4</div>
                <h4 className="text-2xl font-bold text-slate-900 mb-2">Comunidad Privada en Telegram.</h4>
                <p className="text-slate-600 text-sm">Un grupo donde conectás con personas como vos, compartís avances, resolvés dudas y encontrás motivación constante. El link para sumarte te llega en el mail de compra.</p>
              </div>
              <div className="w-full md:w-1/3 flex justify-center">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 shadow-xl transform -rotate-3 hover:rotate-0 transition-transform duration-300">
                  <img src="/bono4.webp" alt="Comunidad privada en Telegram" className="w-full max-w-[200px] rounded-lg" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section id="pricing" className="py-20 border-t border-slate-200">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-10">
            
            {/* Summary */}
            <div className="flex-1 bg-white shadow-sm p-8 rounded-2xl border border-slate-200">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">🎯 ¿Por qué deberías llevarte «De la idea a los ingresos»?</h3>
              <p className="text-slate-600 mb-6">Esto es todo lo que te llevás:</p>
              
              <ul className="space-y-4 mb-8">
                <li className="flex justify-between items-center border-b border-slate-200 pb-2 text-sm">
                  <span className="text-slate-700 font-medium">EBOOK: «De la Idea a los Ingresos»</span>
                  <span className="text-slate-500 line-through">$30.000</span>
                </li>
                <li className="flex justify-between items-center border-b border-slate-200 pb-2 text-sm">
                  <span className="text-slate-700 font-medium">BONO 1: Páginas de venta editables</span>
                  <span className="text-slate-500 line-through">$18.000</span>
                </li>
                <li className="flex justify-between items-center border-b border-slate-200 pb-2 text-sm">
                  <span className="text-slate-700 font-medium">BONO 2: 100 prompts de ChatGPT</span>
                  <span className="text-slate-500 line-through">$15.000</span>
                </li>
                <li className="flex justify-between items-center border-b border-slate-200 pb-2 text-sm">
                  <span className="text-slate-700 font-medium">BONO 3: Mapa de propósito</span>
                  <span className="text-slate-500 line-through">$12.000</span>
                </li>
                <li className="flex justify-between items-center border-b border-slate-200 pb-2 text-sm">
                  <span className="text-slate-700 font-medium">BONO 4: Comunidad privada en Telegram</span>
                  <span className="text-slate-500 line-through">$10.000</span>
                </li>
              </ul>
              
              <div className="space-y-2">
                <div className="flex justify-between text-slate-600 font-medium">
                  <span>Valor del pack</span>
                  <span className="line-through">${formatPrice(PRODUCT.packValue)} ARS</span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold text-xl">
                  <span>{launchActive ? `Precio de lanzamiento (hasta el ${PRODUCT.launchPriceLabel})` : 'Hoy'}</span>
                  <span className="shrink-0">${formatPrice(PRODUCT.unitPrice)} ARS</span>
                </div>
                <div className="flex justify-between text-green-600 font-bold">
                  <span>Te ahorrás</span>
                  <span>${formatPrice(PRODUCT.packValue - PRODUCT.unitPrice)} ARS</span>
                </div>
              </div>
            </div>

            {/* CTA Box */}
            <div className="order-first md:order-none flex-1 bg-gradient-to-b from-blue-300 to-purple-300 p-1 rounded-2xl shadow-[0_20px_50px_rgba(59,130,246,0.18)] relative overflow-hidden">
              <div className="bg-white h-full rounded-xl p-8 flex flex-col items-center text-center border border-blue-500/30">
                {launchActive && (
                  <div className="mb-4 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-sm font-semibold px-4 py-1.5 rounded-full">
                    <span aria-hidden="true">⏳</span> Precio de lanzamiento hasta el {PRODUCT.launchPriceLabel}
                  </div>
                )}
                <h3 className="text-xl font-bold text-slate-900 mb-2">Pack completo</h3>
                <p className="text-blue-600 font-medium mb-6">Ebook «De la Idea a los Ingresos» + 4 bonos</p>

                <div className="mb-2 flex items-start gap-1">
                  <span className="text-3xl font-bold text-slate-900 mt-1">$</span>
                  <span className="text-7xl font-black text-slate-900 tracking-tighter">{formatPrice(PRODUCT.unitPrice)}</span>
                  <span className="text-xl font-bold text-slate-900 mt-6">ARS</span>
                </div>
                <p className="text-sm text-slate-600 mb-8">Pago único · Sin suscripciones</p>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Tu email para recibir el ebook"
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 text-sm mb-3 focus:outline-none focus:border-blue-500 transition"
                />

                <button
                  onClick={handleCheckout}
                  disabled={checkoutLoading}
                  className="bg-green-500 hover:bg-green-400 disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none disabled:hover:scale-100 text-black w-full py-5 rounded-xl font-extrabold text-xl shadow-[0_10px_30px_rgba(34,197,94,0.35)] hover:scale-105 transition-all mb-4">
                  {checkoutLoading ? 'REDIRIGIENDO…' : 'COMPRAR AHORA'}
                </button>

                {checkoutError && (
                  <p role="alert" className="mb-4 text-sm text-red-600 font-medium">{checkoutError}</p>
                )}

                <div className="flex flex-col gap-2 text-sm text-slate-600 font-medium w-full">
                  <div className="flex items-center justify-center gap-2"><i className="fa-solid fa-lock text-green-600"></i> Pago seguro con Mercado Pago</div>
                  <div className="flex items-center justify-center gap-2"><i className="fa-regular fa-envelope text-blue-600"></i> Descarga inmediata por mail</div>
                  <div className="flex items-center justify-center gap-2"><i className="fa-solid fa-shield-halved text-purple-600"></i> Garantía de {PRODUCT.guaranteeDays} días</div>
                </div>
                <p className="mt-4 text-xs text-slate-500 leading-relaxed">
                  Si en {PRODUCT.guaranteeDays} días sentís que no es para vos, escribinos y te devolvemos el dinero.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-20 border-t border-slate-200">
          <h2 className="section-title text-3xl md:text-4xl font-bold tracking-tight text-center text-slate-900 mb-12">Preguntas <span className="title-accent">Frecuentes</span></h2>
          <div className="max-w-3xl mx-auto space-y-6">
            {[
              { q: '¿Necesito tener un ebook ya creado para aprovechar esta guía?', a: 'No. Te enseño desde cero cómo planificar, escribir, diseñar y publicar tu ebook, aunque no tengas ninguna experiencia previa.' },
              { q: '¿Qué herramientas necesito para crear mi ebook?', a: 'Solo necesitás una computadora o celular con acceso a internet. En la guía te muestro herramientas gratuitas y fáciles de usar, como Canva o Google Docs.' },
              { q: '¿La guía me enseña a entregarles el ebook a mis clientes?', a: 'Sí. Te enseño a automatizar la entrega para que tus clientes reciban el archivo apenas pagan, sin que tengas que mandarlo a mano.' },
              { q: '¿Necesito experiencia previa en ventas?', a: '¡No! Este ebook está diseñado para principiantes. Te lleva paso a paso desde lo más básico hasta un sistema listo para aplicar.' },
              { q: '¿Cuánto tiempo tengo acceso al ebook y los bonos?', a: '¡Acceso de por vida! Vas a poder leerlo desde cualquier dispositivo, cuando quieras.' },
              { q: '¿Cómo recibo el ebook y los bonos?', a: 'Apenas se aprueba el pago te llega un mail con el link de descarga y el acceso a la comunidad de Telegram. Si no lo ves, revisá spam o promociones.' },
              { q: '¿Cómo pago?', a: 'Con Mercado Pago: tarjeta de crédito o débito, dinero en cuenta y los demás medios que te ofrezca. Es un pago único, sin suscripciones.' },
              { q: '¿Y si no es para mí?', a: `Tenés ${PRODUCT.guaranteeDays} días de garantía: escribinos al mail de soporte y te devolvemos el dinero.` }
            ].map((faq, i) => (
              <div key={i} className="bg-white shadow-sm border border-slate-200 rounded-xl p-6">
                <h4 className="text-lg font-bold text-slate-900 mb-2">{faq.q}</h4>
                <p className="text-slate-600 text-sm leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA FINAL */}
        <section id="cta-final" className="py-20 border-t border-slate-200">
          <div className="max-w-2xl mx-auto text-center bg-white shadow-sm border border-slate-200 rounded-2xl p-8 md:p-12">
            <h2 className="section-title text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-6">
              Tu idea puede ser <span className="title-accent">tu primer producto</span>
            </h2>
            <ul className="space-y-3 text-left max-w-md mx-auto mb-8 text-slate-700">
              <li className="flex gap-3"><i className="fa-solid fa-check text-green-500 mt-1" aria-hidden="true"></i> Ebook «De la Idea a los Ingresos»</li>
              <li className="flex gap-3"><i className="fa-solid fa-check text-green-500 mt-1" aria-hidden="true"></i> 4 bonos: páginas de venta editables, 100 prompts, Mapa de Propósito y comunidad en Telegram</li>
              <li className="flex gap-3"><i className="fa-solid fa-check text-green-500 mt-1" aria-hidden="true"></i> Pago único con Mercado Pago, descarga inmediata por mail</li>
              <li className="flex gap-3"><i className="fa-solid fa-check text-green-500 mt-1" aria-hidden="true"></i> Garantía de {PRODUCT.guaranteeDays} días</li>
            </ul>
            <p className="text-slate-500 line-through">${formatPrice(PRODUCT.packValue)} ARS</p>
            <p className="text-5xl font-black text-slate-900 tracking-tighter mb-2">${formatPrice(PRODUCT.unitPrice)} <span className="text-xl font-bold">ARS</span></p>
            {launchActive && (
              <p className="text-sm font-semibold text-amber-700 mb-6">⏳ Precio de lanzamiento hasta el {PRODUCT.launchPriceLabel}</p>
            )}
            <Link href="#pricing" className="mt-4 inline-block w-full sm:w-auto bg-green-500 hover:bg-green-400 text-black px-10 py-5 rounded-xl font-extrabold text-lg shadow-[0_10px_30px_rgba(34,197,94,0.35)] transition-all">
              QUIERO EL PACK COMPLETO
            </Link>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-slate-200 py-12 text-center text-slate-500 text-sm">
          <div className="max-w-2xl mx-auto space-y-4">
            <p className="font-bold text-slate-900">⚖️ Términos de Uso</p>
            <p>De la idea a los ingresos es un ebook digital de uso personal e intransferible. Tenés {PRODUCT.guaranteeDays} días de garantía de devolución desde la compra. Está prohibida la copia, distribución o reventa del material.</p>
            <p>📩 Para cualquier consulta o soporte: <a href="mailto:niikoob96@gmail.com" className="underline hover:text-slate-900">niikoob96@gmail.com</a></p>
            <p>
              <a href="mailto:niikoob96@gmail.com?subject=Bot%C3%B3n%20de%20arrepentimiento%20-%20De%20la%20Idea%20a%20los%20Ingresos" className="underline font-medium hover:text-slate-900">
                Botón de arrepentimiento
              </a>{' '}
              · Podés cancelar tu compra dentro de los {PRODUCT.guaranteeDays} días.
            </p>
            <p className="pt-8 opacity-50">&copy; 2026 De la Idea a los Ingresos. Todos los derechos reservados.</p>
          </div>
        </footer>

      </main>

      {/* VENTANA DE COMPRA RÁPIDA (botón del hero) */}
      {buyModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setBuyModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="compra-rapida-titulo"
            className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl p-6 sm:p-8 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setBuyModalOpen(false)}
              aria-label="Cerrar"
              className="absolute top-3 right-4 text-2xl text-slate-400 hover:text-slate-700"
            >
              ×
            </button>

            <h3 id="compra-rapida-titulo" className="text-xl font-bold text-slate-900 mb-1">Pack completo</h3>
            <p className="text-blue-600 font-medium text-sm mb-4">Ebook «De la Idea a los Ingresos» + 4 bonos</p>
            <p className="text-slate-500 line-through text-sm">${formatPrice(PRODUCT.packValue)} ARS</p>
            <p className="text-5xl font-black text-slate-900 tracking-tighter">${formatPrice(PRODUCT.unitPrice)} <span className="text-lg font-bold">ARS</span></p>
            <p className="text-sm text-slate-600 mb-1">Pago único · Sin suscripciones</p>
            {launchActive && (
              <p className="text-sm font-semibold text-amber-700">⏳ Precio de lanzamiento hasta el {PRODUCT.launchPriceLabel}</p>
            )}

            <form
              className="mt-5"
              onSubmit={(e) => {
                e.preventDefault();
                handleCheckout();
              }}
            >
              <label htmlFor="email-compra-rapida" className="block text-left text-sm font-medium text-slate-700 mb-1">
                ¿A qué email te mandamos el ebook?
              </label>
              <input
                id="email-compra-rapida"
                type="email"
                autoComplete="email"
                inputMode="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tuemail@ejemplo.com"
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 mb-3 focus:outline-none focus:border-blue-500 transition"
              />
              <button
                type="submit"
                disabled={checkoutLoading}
                className="bg-green-500 hover:bg-green-400 disabled:bg-slate-300 disabled:text-slate-500 text-black w-full py-4 rounded-xl font-extrabold text-lg shadow-[0_10px_30px_rgba(34,197,94,0.35)] transition-all"
              >
                {checkoutLoading ? 'REDIRIGIENDO…' : 'IR AL PAGO'}
              </button>
            </form>

            {checkoutError && (
              <p role="alert" className="mt-3 text-sm text-red-600 font-medium">{checkoutError}</p>
            )}

            <div className="mt-4 flex flex-col gap-1.5 text-xs text-slate-600 font-medium">
              <div className="flex items-center justify-center gap-2"><i className="fa-solid fa-lock text-green-600" aria-hidden="true"></i> Pago seguro con Mercado Pago</div>
              <div className="flex items-center justify-center gap-2"><i className="fa-regular fa-envelope text-blue-600" aria-hidden="true"></i> Descarga inmediata por mail</div>
              <div className="flex items-center justify-center gap-2"><i className="fa-solid fa-shield-halved text-purple-600" aria-hidden="true"></i> Garantía de {PRODUCT.guaranteeDays} días</div>
            </div>
          </div>
        </div>
      )}

      {/* BARRA DE COMPRA FIJA (solo celular) */}
      <div
        aria-hidden={!showStickyBar}
        className={`md:hidden fixed inset-x-0 bottom-0 z-50 bg-white/95 backdrop-blur border-t border-slate-200 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] px-4 py-3 transition-transform duration-300 ${showStickyBar ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="leading-tight">
            <p className="text-xs text-slate-500">Ebook + 4 bonos</p>
            <p className="text-lg font-black text-slate-900">${formatPrice(PRODUCT.unitPrice)} <span className="text-xs font-bold">ARS</span></p>
            {launchActive && (
              <p className="text-[11px] font-semibold text-amber-700">Lanzamiento hasta el {PRODUCT.launchPriceLabel}</p>
            )}
          </div>
          <Link
            href="#pricing"
            tabIndex={showStickyBar ? 0 : -1}
            className="shrink-0 bg-green-500 hover:bg-green-400 text-black px-5 py-3 rounded-xl font-extrabold text-sm shadow-[0_6px_18px_rgba(34,197,94,0.35)]"
          >
            QUIERO EL PACK
          </Link>
        </div>
      </div>
    </div>
  );
}
