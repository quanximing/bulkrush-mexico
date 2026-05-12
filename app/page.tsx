"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { 
  MessageCircle, Globe, CheckCircle2, Play, Star, 
  Send,  
  Instagram, 
  Facebook, 
  Twitter,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import LiteYouTubeEmbed from 'react-lite-youtube-embed';
import 'react-lite-youtube-embed/dist/LiteYouTubeEmbed.css';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';
import * as gtag from './lib/gtag'; 
import { useSearchParams } from 'next/navigation'; // 1. 引入 hook

// --- 货币转换函数 (CNY 转 USD 和 MXN) ---
const EXCHANGE_RATES = {
  CNY_TO_USD: 1 / 7,       // 1 CNY ≈ $0.143
  CNY_TO_MXN: 2.85        // 1 CNY ≈ 2.85 MXN (根据当前汇率调整)
};

const formatPrice = (cnyPrice: number, lang: 'en' | 'es') => {
  if (lang === 'en') {
    const usdPrice = cnyPrice * EXCHANGE_RATES.CNY_TO_USD;
    return `$${usdPrice.toFixed(2)} USD`;
  } else {
    const mxnPrice = Math.round(cnyPrice * EXCHANGE_RATES.CNY_TO_MXN);
    return `$${mxnPrice.toLocaleString('es-MX')} MXN`;
  }
};

const formatTiers = (tiersCNY: string, lang: 'en' | 'es') => {
  const parts = tiersCNY.split('|').map(part => {
    const [qty, priceStr] = part.split(':');
    const cnyPrice = parseFloat(priceStr.trim());
    const formattedPrice = formatPrice(cnyPrice, lang);
    return `${qty}: ${formattedPrice}`;
  });
  return parts.join(' | ');
};

// --- 1. 翻译数据 (英语 & 西班牙语) ---
const translations = {
  en: {
    nav: { products: "Products", verify: "Verification", reviews: "Reviews", contact: "Wholesale" },
    hero: { badge: "MEXICO STOCK READY • FAST DISPATCH", title: "Original Quality.", subtitle: "Wholesale Price.", btn1: "Browse Products", btn2: "Get Catalog" },
    services: {
      s1: { t: "24/7 Support", d: "Local Service" },
      s2: { t: "6-Month Warranty", d: "Worry-free" },
      s3: { t: "Free Shipping", d: "Selected Areas" },
      s4: { t: "Strict QC", d: "Every Unit Tested" }
    },
    products: { 
      title: "Featured Catalog", 
      sub: "Tiered pricing for bulk orders. Original & Certified.", 
      contactBtn: "Inquiry Now", 
      moq: "Min. Order", 
      priceStart: "From",
      categories: ["All", "Audio", "Personal Care"]
    },
    footer: {
      about: "Leading premium electronics wholesaler in Mexico. We bridge global quality with local reliability.",
      newsletter: "Stay Updated",
      subText: "Get the latest wholesale price list monthly.",
      placeholder: "Enter email address",
      join: "Subscribe"
    },
    verify: { title: "Authenticity Check", desc: "Watch our live demonstration of scanning original codes and connecting to official apps.", list: ["Official Web Verification", "Real-time App Connection", "Security Check"] },
    testimonials: {
      title: "Partners Trust",
      list: [
        { name: "Carlos Ruiz", role: "Retailer - CDMX", content: "Best supplier for audio gear. The QC is very strict, never had a dead-on-arrival unit." },
        { name: "Elena Gomez", role: "Shop Owner - Monterrey", content: "Fast delivery and original quality. My customers love the hair dryers." },
        { name: "Miguel Angel", role: "Dropshipper", content: "Reliable stock. Fast dispatch really helps my business growth." }
      ]
    },
    stats: { s1: "Years Experience", s2: "Annual Output", s3: "Factory Area", s4: "Global Partners" },
    waMessage: "Hi, I am interested in your products. Can I get the wholesale price list?"
  },
  es: {
    nav: { products: "Productos", verify: "Verificación", reviews: "Reseñas", contact: "Mayoreo" },
    hero: { badge: "STOCK LISTO EN MÉXICO • ENVÍO RÁPIDO", title: "Calidad Original.", subtitle: "Precio Mayoreo.", btn1: "Ver Productos", btn2: "Obtener Catálogo" },
    services: {
      s1: { t: "Soporte 24/7", d: "Servicio Local" },
      s2: { t: "Garantía 6 Meses", d: "Sin Preocupaciones" },
      s3: { t: "Envío Gratis", d: "Áreas Seleccionadas" },
      s4: { t: "QC Estricto", d: "Cada Unidad Probada" }
    },
    products: { 
      title: "Catálogo Destacado", 
      sub: "Precios escalonados para pedidos grandes. Original y Certificado.", 
      contactBtn: "Consultar Precio", 
      moq: "Pedido Mín.", 
      priceStart: "Desde",
      categories: ["Todo", "Audio", "Cuidado Personal"]
    },
    footer: {
      about: "Distribuidor mayorista de electrónica premium líder en México. Conectamos calidad global con confianza local.",
      newsletter: "Mantente al Día",
      subText: "Recibe la lista de precios de mayoreo más reciente cada mes.",
      placeholder: "Correo electrónico",
      join: "Unirse"
    },
    verify: { title: "Control de Calidad", desc: "Vea nuestra demostración en vivo escaneando códigos originales y conectándose a aplicaciones oficiales.", list: ["Verificación Web Oficial", "Conexión a App en Tiempo Real", "Chequeo de Seguridad"] },
    testimonials: {
      title: "Confianza de Socios",
      list: [
        { name: "Carlos Ruiz", role: "Minorista - CDMX", content: "El mejor proveedor de audio. El control de calidad es muy estricto, nunca recibí una unidad fallida." },
        { name: "Elena Gomez", role: "Dueña de Tienda - Monterrey", content: "Envío rápido y calidad original. A mis clientes les encantan los secadores." },
        { name: "Miguel Angel", role: "Dropshipper", content: "Stock confiable. El despacho rápido realmente ayuda al crecimiento de mi negocio." }
      ]
    },
    stats: { s1: "Años Experiencia", s2: "Producción Anual", s3: "Área de Fábrica", s4: "Socios Globales" },
    waMessage: "Hola, estoy interesado en sus productos. ¿Podría enviarme la lista de precios de mayoreo?"
  }
};

// --- 2. 产品数据 ---
const PRODUCTS = [
  {
    id: 1,
    name: "Tune 310c Wired earphone TYPE-C",
    categoryEn: "Audio",
    tag: "Best Seller",
    img: "/images/Tune-310c-Wired-earphone.webp",
    moq: 120,
    startPrice: "28",
    tiers: "120-600pcs: 28 | 600+pcs: 24",
  },
  {
    id: 2,
    name: "Tune 305C Wired Earphones TYPE-C",
    categoryEn: "Audio",
    tag: "New Arrival",
    img: "/images/Tune-305C-WiredEarphones.webp",
    moq: 120,
    startPrice: "28",
    tiers: "120-600pcs: 28 | 600+pcs: 24",
  },
  {
    id: 3,
    name: "Tune110 Wired Earphones 3.5mm",
    categoryEn: "Audio",
    tag: "Hot",
    img: "/images/Tune110-Wired-earphone.webp",
    moq: 120,
    startPrice: "18",
    tiers: "120-600pcs: 18 | 600+pcs: 15",
  },
  {
    id: 4,
    name: "RealM.i Wired earphone Buds3 TYPE-C | 3.5mm",
    categoryEn: "Audio",
    tag: "Hot",
    img: "/images/realmi-wired-earphone-buds3.webp",
    moq: 120,
    startPrice: "20",
    tiers: "120-600pcs: 20 | 600+pcs: 17",
  },
  {
    id: 5,
    name: "RealM.i Wired earphone Buds2",
    categoryEn: "Audio",
    tag: "Hot",
    img: "/images/realmi-wired-earphone-buds2.webp",
    moq: 120,
    startPrice: "25",
    tiers: "120-600pcs: 25 | 600+pcs: 21",
  },
  {
    id: 6,
    name: "XiaoM.i Wired Earphones TYPE-C",
    categoryEn: "Audio",
    tag: "Hot",
    img: "/images/xiaomi-wired-earphone.webp",
    moq: 120,
    startPrice: "17",
    tiers: "120-600pcs: 17 | 600+pcs: 14",
  },
  {
    id: 7,
    name: "Mi Piston In-Ear Headphones Fresh Edition 3.5mm",
    categoryEn: "Audio",
    tag: "Hot",
    img: "/images/xiaomi-wired-earphone-fresh.webp",
    moq: 120,
    startPrice: "13",
    tiers: "120-600pcs: 13 | 600+pcs: 11",
  },
  {
    id: 20,
    name: "High-Speed Ionic Hair Dryer HD08",
    categoryEn: "Personal Care",
    tag: "New Arrival",
    img: "/images/hairDryer-hd08.webp",
    moq: 5,
    startPrice: "840", // 120 * 7
    tiers: "5-20pcs: 840 | 20+pcs: 665",
  },
  {
    id: 21,
    name: "Airstrait straightener HT01",
    categoryEn: "Personal Care",
    tag: "New Arrival",
    img: "/images/straightener-ht01.webp",
    moq: 5,
    startPrice: "1820", // 260 * 7
    tiers: "5-20pcs: 1820 | 20+pcs: 1575",
  },
  {
    id: 22,
    name: "Airwrap i.d. multi-styler HS08",
    categoryEn: "Personal Care",
    tag: "New Arrival",
    img: "/images/hs08.webp",
    moq: 5,
    startPrice: "2940", // 420 * 7
    tiers: "5-20pcs: 2940 | 20+pcs: 2765",
  }
];


const StatItem = ({ end, label, suffix = "" }: { end: number, label: string, suffix?: string }) => {
  const { ref, inView } = useInView({ triggerOnce: true });
  return (
    <div ref={ref} className="p-2 sm:p-8 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
      <div className="text-2xl sm:text-5xl font-black text-blue-600 mb-2 tracking-tighter">
        {inView ? <CountUp end={end} duration={2} /> : 0}{suffix}
      </div>
      <p className="text-[7px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{label}</p>
    </div>
  );
};

// --- 新增一个组件函数，把原 App 里的东西全丢进来 ---
function DashboardContent() {
  const [lang, setLang] = useState<'en' | 'es'>('es');
  const searchParams = useSearchParams(); // 2. 获取 URL 参数
  const [activeTab, setActiveTab] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  
  const t = translations[lang];

  // 3. 定义显示规则：只有当 URL 包含 ?show_price=true 时才显示真实价格
  // 你可以自定义这个 key 和 value，比如 ?token=your_secret_key
  const canShowPrice = searchParams.get('show_price') === 'true';

  // 4. 修改价格格式化函数，使其支持隐藏逻辑
  const formatPrice = (cnyPrice: number, lang: 'en' | 'es') => {
    if (!canShowPrice) return "****"; // 如果没有权限，直接返回星号

    if (lang === 'en') {
      const usdPrice = cnyPrice * EXCHANGE_RATES.CNY_TO_USD;
      return `$${usdPrice.toFixed(2)} USD`;
    } else {
      const mxnPrice = Math.round(cnyPrice * EXCHANGE_RATES.CNY_TO_MXN);
      return `$${mxnPrice.toLocaleString('es-MX')} MXN`;
    }
  };

  // 5. 修改阶梯价格格式化函数
  const formatTiers = (tiersCNY: string, lang: 'en' | 'es') => {
    const parts = tiersCNY.split('|').map(part => {
      const [qty, priceStr] = part.split(':');
      const cnyPrice = parseFloat(priceStr.trim());
      
      // 调用上面修改后的 formatPrice
      const formattedPrice = formatPrice(cnyPrice, lang);
      return `${qty}: ${formattedPrice}`;
    });
    return parts.join(' | ');
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const currentCat = translations.en.products.categories[activeTab];
  const filteredProducts = currentCat === "All" 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.categoryEn === currentCat);

  const whatsappLink = `https://wa.me/8613760182994?text=${encodeURIComponent(t.waMessage)}`;

  const handleWholesaleClick = (location: string) => {
    gtag.event('wholesale_inquiry_click', {
      category: 'Conversion',
      label: `Location: ${location}`,
      value: 1
    });
    setTimeout(() => {
      window.open(whatsappLink, '_blank');
    }, 200);
  };

  const toggleLanguage = () => {
    const newLang = lang === 'en' ? 'es' : 'en';
    setLang(newLang);
    gtag.event('change_language', {
      category: 'Engagement',
      label: `Changed to ${newLang}`,
    });
  };

   return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-100">
      
      {/* --- 导航栏 --- */}
      <nav className={`fixed top-0 w-full z-[100] transition-all duration-500 px-6 
        ${isScrolled ? "bg-white/90 backdrop-blur-xl shadow-sm py-4" : "bg-transparent py-8"}`}
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className={`text-2xl font-black tracking-tighter transition-colors duration-300 ${isScrolled ? "text-blue-600" : "text-white"}`}>
            BULKRUSH<span className={isScrolled ? "text-slate-900" : "text-blue-400"}>.</span>
          </div>
          
          <div className="flex items-center gap-4 md:gap-8">
            <div className={`hidden lg:flex gap-10 font-bold text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 ${isScrolled ? "text-slate-600" : "text-white/70"}`}>
              <a href="#products" className="hover:text-blue-600 transition-colors">{t.nav.products}</a>
              <a href="#verify" className="hover:text-blue-600 transition-colors">{t.nav.verify}</a>
              <a href="#testimonials" className="hover:text-blue-600 transition-colors">{t.nav.reviews}</a>
            </div>

            <button 
              onClick={toggleLanguage}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-[10px] font-black transition-all duration-300 border
                ${isScrolled 
                  ? "bg-slate-100 text-slate-900 border-slate-200 hover:bg-slate-200" 
                  : "bg-white/10 text-white border-white/20 hover:bg-white/20 backdrop-blur-md"
                }`}
            >
              <Globe className="w-3.5 h-3.5 text-blue-500" />
              <span>{lang === 'en' ? "MÉXICO (ES)" : "ENGLISH"}</span>
            </button>

            <button 
              onClick={() => handleWholesaleClick('Navbar')}
              className={`hidden sm:flex items-center gap-2 px-8 py-3 rounded-full text-[10px] font-black transition-all shadow-xl active:scale-95 uppercase tracking-widest
              ${isScrolled ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-white text-blue-600 hover:bg-slate-50"}`}
            >
              {t.nav.contact}
            </button>
          </div>
        </div>
      </nav>

      {/* --- Hero Section --- */}
      <section className="relative h-screen flex items-center justify-center bg-slate-950 overflow-hidden px-6 text-center">
        <div className="absolute inset-0">
          <Image src="/images/hero-background.webp" className="w-full h-full object-cover opacity-30" alt="B2B Mexico" fill priority />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-transparent to-white" />
        </div>
        
        <div className="relative z-10 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-3 px-5 py-2 rounded-full border border-blue-500/30 text-blue-400 text-[10px] font-black mb-10 tracking-[0.3em] bg-blue-500/10 backdrop-blur-md uppercase">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            {t.hero.badge}
          </motion.div>
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-9xl font-black text-white mb-8 tracking-tighter italic leading-[0.85] uppercase">
            {t.hero.title}<br/><span className="text-blue-600 not-italic">{t.hero.subtitle}</span>
          </h1>
          <div className="flex flex-col sm:flex-row gap-6 justify-center mt-16">
            <a href="#products" className="bg-blue-600 text-white px-12 py-5 rounded-full font-black text-[11px] uppercase tracking-[0.2em] hover:bg-blue-700 transition-all hover:-translate-y-1 shadow-2xl shadow-blue-600/40">
              {t.hero.btn1}
            </a>
            <button 
              onClick={() => handleWholesaleClick('Hero')}
              className="bg-white/5 backdrop-blur-xl text-white border border-white/10 px-12 py-5 rounded-full font-black text-[11px] uppercase tracking-[0.2em] hover:bg-white/10 transition-all">
              {t.hero.btn2}
            </button>
          </div>
        </div>
      </section>

      {/* --- Services Bar --- */}
      <section className="py-12 bg-white relative z-20 -mt-20 mx-6 rounded-[40px] shadow-[0_30px_100px_rgba(0,0,0,0.1)] border border-slate-50 max-w-7xl lg:mx-auto">
        <div className="px-10 grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {[
            { ...t.services.s1, icon: (<svg viewBox="0 0 24 24" className="w-9 h-9 text-blue-600"><path fill="currentColor" d="M12 2a9 9 0 0 0-9 9v3a3 3 0 0 0 3 3h1v-8H5v-1a7 7 0 1 1 14 0v1h-2v8h1a3 3 0 0 0 3-3v-3a9 9 0 0 0-9-9Z" /><rect x="17" y="14" width="3" height="5" rx="1" /><rect x="4" y="14" width="3" height="5" rx="1" /></svg>) },
            { ...t.services.s2, icon: (<svg viewBox="0 0 24 24" className="w-9 h-9 text-blue-600"><path fill="currentColor" d="M12 2L4 5v6.5c0 4.8 3.4 9.3 8 10.5 4.6-1.2 8-5.7 8-10.5V5l-8-3zm0 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" /></svg>) },
            { ...t.services.s3, icon: (<svg viewBox="0 0 24 24" className="w-10 h-10 text-blue-600"><path fill="currentColor" d="M5 8h11v8H5V8zm12 2h3l3 3v3h-6v-6z" /><circle cx="8" cy="18" r="2" fill="currentColor" /><circle cx="18" cy="18" r="2" fill="currentColor" /></svg>) },
            { ...t.services.s4, icon: (<svg viewBox="0 0 24 24" className="w-9 h-9 text-blue-600"><circle cx="12" cy="12" r="3" fill="currentColor" /><path fill="currentColor" d="M5 5h4V3H5a2 2 0 0 0-2 2v4h2V5Zm14-2h-4v2h4v4h2V5a2 2 0 0 0-2-2Zm0 16h-4v2h4a2 2 0 0 0 2-2v-4h-2v4ZM5 15H3v4a2 2 0 0 0 2 2h4v-2H5v-4Z" /></svg>) }
          ].map((item, i) => (
            <div key={i} className="flex flex-col md:flex-row items-center gap-3 md:gap-6 group">
              <div className="flex-shrink-0 transition-all duration-500 group-hover:scale-110">
                {item.icon}
              </div>
              <div className="relative pl-0 md:pl-6 text-center md:text-left">
                <div className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-8 bg-slate-100 group-hover:bg-blue-600 transition-all" />
                <h4 className="font-black text-[13px] uppercase tracking-tight text-slate-900 leading-tight">{item.t}</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">{item.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- Products Section --- */}
      <section id="products" className="py-32 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
          <div className="max-w-xl">
            <h2 className="text-5xl md:text-6xl font-black tracking-tighter mb-6 italic uppercase leading-[0.9]">{t.products.title}</h2>
            <p className="text-slate-500 font-bold text-lg">{t.products.sub}</p>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar w-full md:w-auto">
            {t.products.categories.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab(idx)}
                className={`px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all 
                  ${activeTab === idx ? "bg-blue-600 text-white shadow-xl shadow-blue-100" : "bg-slate-50 text-slate-400 hover:bg-slate-100"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((p) => (
              <motion.div layout key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="group bg-white rounded-[40px] overflow-hidden border border-slate-100 hover:shadow-2xl transition-all duration-500">
                <div className="relative aspect-[4/5] overflow-hidden bg-slate-50">
                  <img src={p.img} alt={p.name} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                  <div className="absolute top-6 left-6 bg-blue-600 text-white text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
                    {p.tag}
                  </div>
                </div>
                <div className="p-8">
                  <div className="mb-4">
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{p.categoryEn}</span>
                    <h3 className="font-bold text-slate-900 text-lg mt-1 leading-tight line-clamp-1">{p.name}</h3>
                  </div>
                  
                  <div className="bg-slate-50 rounded-2xl p-4 mb-6 border border-slate-100">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-400">
                      <span>{t.products.moq}: {p.moq} Units</span>
                      <span className="text-blue-600">{t.products.priceStart} {formatPrice(parseFloat(p.startPrice), lang)}</span>
                    </div>
                    <p className="text-[9px] text-slate-400 font-medium italic">{formatTiers(p.tiers, lang)}</p>
                  </div>

                  <button 
                    onClick={() => {
                      gtag.event('product_inquiry_click', {
                        category: 'Ecommerce',
                        label: p.name,
                      });
                      handleWholesaleClick('Product_Card');
                    }}
                    className="w-full bg-slate-950 text-white py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-green-600 transition-all group-hover:translate-y-[-4px]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t.products.contactBtn}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* --- Video Verification --- */}
      <section id="verify" className="py-12 sm:py-32 bg-slate-950 text-white overflow-hidden relative rounded-[40px] sm:rounded-[60px] mx-6">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 grid lg:grid-cols-2 gap-12 sm:gap-24 items-center relative z-10">
          <div>
            <h2 className="text-4xl sm:text-6xl lg:text-8xl font-black mb-6 sm:mb-10 italic uppercase tracking-tighter leading-[0.8]">
              {t.verify.title}
            </h2>
            <p className="text-slate-400 font-bold text-sm sm:text-lg lg:text-xl mb-8 sm:mb-12 leading-relaxed">{t.verify.desc}</p>
            <div className="space-y-3 sm:space-y-4">
              {t.verify.list.map((item, i) => (
                <div key={i} className="flex items-center gap-3 sm:gap-6 bg-white/5 p-4 sm:p-6 rounded-2xl sm:rounded-[32px] border border-white/10 hover:bg-white/10 transition-all group">
                  <div className="bg-blue-600 p-2 sm:p-3 rounded-full group-hover:scale-110 transition-transform flex-shrink-0"><ShieldCheck className="w-4 sm:w-5 h-4 sm:h-5 text-white" /></div>
                  <span className="font-black text-[10px] sm:text-[12px] uppercase tracking-widest">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl sm:rounded-[60px] overflow-hidden border-2 sm:border-[16px] border-white/5 aspect-video bg-slate-900">
             <LiteYouTubeEmbed id="jq5Bh3LhHsk" title="Verification" poster="maxresdefault" />
          </div>
        </div>
      </section>

      {/* --- Statistics --- */}
      <section className="py-12 sm:py-32">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-8">
          <StatItem end={15} label={t.stats.s1} suffix="+" />
          <StatItem end={200} label={t.stats.s2} suffix="K+" />
          <StatItem end={18} label={t.stats.s3} suffix="K+" />
          <StatItem end={50} label={t.stats.s4} suffix="+" />
        </div>
      </section>

      {/* --- Testimonials --- */}
      <section id="testimonials" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tighter italic uppercase mb-16">{t.testimonials.title}</h2>
          <div className="grid md:grid-cols-3 gap-8 text-left">
            {t.testimonials.list.map((item, i) => (
              <div key={i} className="p-8 rounded-[24px] bg-white shadow-sm border border-slate-100">
                <div className="flex gap-1 mb-4 text-yellow-400">
                  {[...Array(5)].map((_, s) => <Star key={s} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-slate-600 font-medium italic mb-6 leading-relaxed">"{item.content}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-black">{item.name[0]}</div>
                  <div>
                    <div className="font-black text-xs uppercase text-slate-900">{item.name}</div>
                    <div className="text-[10px] font-bold text-blue-500 uppercase">{item.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- Footer --- */}
      <footer className="bg-slate-950 text-white pt-32 pb-12 px-10 rounded-t-[60px]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-20 mb-24">
          <div className="space-y-8">
            <div className="text-3xl font-black tracking-tighter text-blue-500">BULKRUSH<span className="text-white">.</span></div>
            <p className="text-slate-400 text-sm leading-relaxed font-medium">{t.footer.about}</p>
            <div className="flex gap-5">
              <a href="#" className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-blue-600 transition-all border border-white/10"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-blue-600 transition-all border border-white/10"><Facebook className="w-5 h-5" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-black text-[10px] uppercase tracking-[0.3em] mb-10 text-blue-500">Quick Navigation</h4>
            <ul className="space-y-6 text-sm font-bold text-slate-300">
              <li><a href="#products" className="hover:text-blue-500 transition-colors">Products Catalog</a></li>
              <li><a href="#verify" className="hover:text-blue-500 transition-colors">Verification</a></li>
              <li><a href="#testimonials" className="hover:text-blue-500 transition-colors">Reviews</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-black text-[10px] uppercase tracking-[0.3em] mb-10 text-blue-500">Contact Point</h4>
            <ul className="space-y-6 text-sm font-bold text-slate-300">
              <li className="flex gap-4 items-start">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2" />
                <span>CDMX, México</span>
              </li>
              <li className="flex gap-4 items-start">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2" />
                <span>sales@bulkrush.com</span>
              </li>
              <li className="flex gap-4 items-start text-green-500">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2" />
                <span>+52 1 55 1234 5678</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-black text-[10px] uppercase tracking-[0.3em] mb-10 text-blue-500">{t.footer.newsletter}</h4>
            <div className="relative group">
              <input 
                type="email" 
                placeholder={t.footer.placeholder} 
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-blue-600 transition-all"
              />
              <button className="absolute right-2 top-2 bg-blue-600 p-2.5 rounded-xl hover:bg-blue-700">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 pt-12 text-center">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em]">
            © 2026 BULKRUSH GLOBAL SUPPLY CHAIN LTD. ALL RIGHTS RESERVED.
          </p>
        </div>
      </footer>

      {/* --- WhatsApp Float --- */}
      <button 
        onClick={() => handleWholesaleClick('Floating_Button')}
        className="fixed bottom-10 right-10 z-[100] bg-green-500 text-white px-10 py-5 rounded-full shadow-[0_20px_60px_rgba(34,197,94,0.4)] flex items-center gap-4 font-black text-[11px] uppercase tracking-widest hover:scale-105 transition-all"
      >
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
        </span>
        WA Mayoreo
      </button>
    </div>
  );
}

// --- 现在的 App 组件只负责这个 ---
export default function App() {
  return (
    // fallback 可以放一个背景色，防止加载时白屏闪烁
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <DashboardContent />
    </Suspense>
  );
}