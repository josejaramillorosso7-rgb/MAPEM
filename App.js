import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { 
  getFirestore, collection, doc, setDoc, onSnapshot, updateDoc, serverTimestamp 
} from 'firebase/firestore';
import { 
  BookOpen, Download, ShieldCheck, Zap, CheckCircle, ArrowRight, CreditCard, 
  Wallet, Smartphone, ChevronRight, Copy, ExternalLink, Menu, X, AlertCircle,
  Clock, Lock, Settings, Star, Layers, Users, MessageCircle, Globe, Target, Award, ChevronDown
} from 'lucide-react';

// --- CONFIGURACIÓN OFICIAL DE TU PROYECTO FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyDkV7w7JtivbLskbooS3MrEXFD0HxgrZR8",
  authDomain: "proyectomapem-fece9.firebaseapp.com",
  projectId: "proyectomapem-fece9",
  storageBucket: "proyectomapem-fece9.firebasestorage.app",
  messagingSenderId: "968898818196",
  appId: "1:968898818196:web:9cf35fc9d0c70441008481",
  measurementId: "G-RZVJ8L9MG1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "proyectomapem-fece9";

export default function App() {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState('landing'); 
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [reference, setReference] = useState('');
  const [currentTxId, setCurrentTxId] = useState(null);
  const [isCopying, setIsCopying] = useState(false);
  const [allPayments, setAllPayments] = useState([]);
  const [adminPass, setAdminPass] = useState('');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const myPaymentData = {
    paypal: "josejaramillorosso7@gmail.com", 
    usdt: "TCSkNyHk2HurWshC7KdAxmxTFtrVJcR5fW", 
    nequi: "3142815983", 
    titular: "Jose Jaramillo",
    whatsapp: "573142815983", 
    archivoLibro: "https://docs.google.com/document/d/15eH9sthOW_h-M0xZnH2hmTCKtmW5yRdV/edit?usp=drive_link&ouid=100752469546090586691&rtpof=true&sd=true",
    adminSecret: "admin123" 
  };

  const paymentMethods = [
    { id: 'paypal', name: 'PayPal', icon: <CreditCard />, color: 'bg-blue-600', instructions: "Envía $10 USD. Ingresa tu correo de PayPal aquí." },
    { id: 'usdt', name: 'USDT (TRC20)', icon: <Wallet />, color: 'bg-green-500', instructions: "Envía 10 USDT a la dirección TRC20. Ingresa el Hash de transacción." },
    { id: 'nequi', name: 'Nequi', icon: <Smartphone />, color: 'bg-purple-600', instructions: "Envía $40.000 COP al número indicado. Ingresa la referencia del pago." }
  ];

  useEffect(() => {
    const initAuth = async () => {
      try { await signInAnonymously(auth); } catch (e) { console.error("Error Auth:", e); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !currentTxId) return;
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'payments', currentTxId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data().status === 'approved') {
        setStep('success');
      }
    });
    return () => unsubscribe();
  }, [user, currentTxId]);

  useEffect(() => {
    if (!user || !isAdminAuthenticated) return;
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'payments');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const payments = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setAllPayments(payments);
    });
    return () => unsubscribe();
  }, [user, isAdminAuthenticated]);

  const handleConfirmPayment = async () => {
    if (!user || !reference) return alert("Ingresa la referencia.");
    const txId = reference.replace(/\s/g, '_').toLowerCase() + "_" + Date.now();
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'payments', txId), {
        reference, method: selectedMethod.id, status: 'pending', userId: user.uid, createdAt: serverTimestamp(), amount: "$10 USD"
      });
      setCurrentTxId(txId);
      setStep('pending');
    } catch (e) { alert("Error al guardar. Verifica que Firestore esté en 'Modo Prueba'."); }
  };

  const approvePayment = async (id) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'payments', id), { status: 'approved' });
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setIsCopying(true);
    setTimeout(() => setIsCopying(false), 2000);
  };

  const faqs = [
    { q: "¿Qué es la Educación Matemática Crítica?", a: "Es un enfoque pedagógico que utiliza las matemáticas como herramienta para analizar y transformar la realidad social, fomentando la justicia y la democracia." },
    { q: "¿En qué formato recibo el material?", a: "Recibirás acceso digital inmediato a la guía oficial y los talleres complementarios en formato PDF de alta calidad." },
    { q: "¿Cómo se verifica mi pago?", a: "Jose verifica manualmente cada referencia. Este proceso suele tardar entre 5 y 15 minutos. Una vez aprobado, la página se actualizará sola." },
    { q: "¿El acceso es permanente?", a: "Sí, una vez comprado tienes acceso de por vida al material y a las actualizaciones que se realicen del Proyecto MAPEM." }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden">
      {/* Barra de Navegación */}
      <nav className="bg-white/90 backdrop-blur-md border-b h-16 flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setStep('landing')}>
          <div className="bg-blue-600 p-1.5 rounded-lg text-white shadow-lg shadow-blue-200"><BookOpen size={20} /></div>
          <span className="font-black text-xl tracking-tighter">MAPEM</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setStep('admin')} className="text-slate-300 hover:text-slate-600 transition-colors">
            <Settings size={18} />
          </button>
          <button onClick={() => setStep('payment')} className="bg-blue-600 text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-blue-700 shadow-md transition-all">
            Comprar $10
          </button>
        </div>
      </nav>

      {step === 'landing' && (
        <main className="animate-in fade-in duration-700">
          {/* Hero Section */}
          <section className="relative py-16 md:py-32 bg-white px-4 overflow-hidden text-center md:text-left">
            <div className="absolute top-0 right-0 w-1/3 h-full bg-blue-50/50 skew-x-12 -z-10 translate-x-20"></div>
            <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-6">
                  <Award size={14} /> Registro Propiedad Intelectual
                </div>
                <h1 className="text-5xl md:text-8xl font-black text-slate-900 leading-[0.9] mb-6 tracking-tighter">
                  Proyecto <span className="text-blue-600">MAPEM</span>
                </h1>
                <p className="text-xl text-slate-500 mb-10 leading-relaxed max-w-lg font-medium">
                  La metodología de <strong>Adonay Jaramillo Garrido</strong> para transformar la enseñanza matemática en una herramienta de justicia social.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                  <button onClick={() => setStep('payment')} className="bg-slate-900 text-white px-10 py-5 rounded-2xl text-xl font-black shadow-2xl hover:bg-blue-600 flex items-center justify-center gap-3 transition-transform hover:scale-105 active:scale-95">
                    ¡Obtener Guía y Talleres! <ArrowRight />
                  </button>
                </div>
              </div>
              <div className="relative flex justify-center">
                <div className="w-64 h-80 md:w-80 md:h-[480px] bg-slate-900 rounded-[40px] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)] border border-white/10 p-10 flex flex-col justify-between text-white transform rotate-3 hover:rotate-0 transition-transform duration-700">
                  <BookOpen className="w-12 h-12 text-blue-500" />
                  <div>
                    <p className="text-4xl font-black uppercase leading-none">MAPEM<br/>Talleres</p>
                    <p className="text-blue-400 font-bold text-sm mt-4 tracking-widest uppercase italic">Quinto Grado</p>
                    <div className="h-1 w-12 bg-blue-500 mt-4"></div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Beneficios */}
          <section className="py-20 bg-slate-900 text-white px-4">
            <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-12">
              <div className="flex flex-col items-center text-center p-8 bg-white/5 rounded-[40px] border border-white/10">
                <Zap className="text-blue-400 mb-6" size={40} />
                <h3 className="text-xl font-bold mb-2 tracking-tight">Acceso Inmediato</h3>
                <p className="text-slate-400">Descarga digital tras la verificación de tu pago. Sin esperas de envío físico.</p>
              </div>
              <div className="flex flex-col items-center text-center p-8 bg-white/5 rounded-[40px] border border-white/10">
                <Layers className="text-blue-400 mb-6" size={40} />
                <h3 className="text-xl font-bold mb-2 tracking-tight">Material Práctico</h3>
                <p className="text-slate-400">Incluye la guía teórica y talleres de aplicación listos para el aula de clase.</p>
              </div>
              <div className="flex flex-col items-center text-center p-8 bg-white/5 rounded-[40px] border border-white/10">
                <ShieldCheck className="text-blue-400 mb-6" size={40} />
                <h3 className="text-xl font-bold mb-2 tracking-tight">Pago Verificado</h3>
                <p className="text-slate-400">Soporte directo vía WhatsApp con Jose Jaramillo para asegurar tu acceso.</p>
              </div>
            </div>
          </section>

          {/* Contenido del Libro */}
          <section className="py-24 bg-white px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-4xl font-black text-center mb-16 tracking-tighter uppercase">¿Qué contiene esta guía?</h2>
              <div className="grid gap-8">
                {[
                  { n: "01", t: "Educación Matemática Crítica (EMC)", d: "Fundamentos pedagógicos para que las matemáticas analicen y transformen la realidad social." },
                  { n: "02", t: "Matemáticas y los ODS", d: "Resolución de problemas globales (hambre, salud, clima) mediante modelado de datos estadísticos." },
                  { n: "03", t: "Comprensión Lectora Matemática", d: "Estrategias didácticas para interpretar enunciados matemáticos complejos con éxito." },
                  { n: "04", t: "Talleres de Quinto Grado", d: "Ejercicios prácticos diseñados para fomentar la abstracción, el pensamiento lógico y la comunicación." },
                  { n: "05", t: "Aprendizaje Experiencial", d: "Marco teórico integrado con las inteligencias múltiples y el aprendizaje basado en problemas." }
                ].map((cap, i) => (
                  <div key={i} className="flex items-start gap-6 p-8 rounded-[35px] bg-slate-50 border-2 border-transparent hover:border-blue-500 transition-all group hover:bg-white shadow-sm">
                    <span className="text-5xl font-black text-blue-100 group-hover:text-blue-600 transition-colors">{cap.n}</span>
                    <div>
                      <h4 className="font-black text-2xl text-slate-800 mb-2 tracking-tighter">{cap.t}</h4>
                      <p className="text-slate-500 leading-relaxed font-medium">{cap.d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Testimonios */}
          <section className="py-24 bg-slate-50 px-4 border-y border-slate-200">
            <div className="max-w-6xl mx-auto text-center">
              <h2 className="text-4xl font-black mb-16 uppercase tracking-tighter">Voces de la Comunidad</h2>
              <div className="grid md:grid-cols-3 gap-8 text-left">
                {[
                  { name: "Andrés G.", role: "Docente de Primaria", text: "El enfoque EMC de Adonay cambió mi forma de dar clase. Los estudiantes ahora ven la utilidad real de los datos." },
                  { name: "Lucía M.", role: "Investigadora Educativa", text: "Un material riguroso y necesario. La conexión con los ODS es brillante y muy fácil de aplicar en el aula." },
                  { name: "Carlos R.", role: "Padre de Familia", text: "Mi hijo de quinto grado está mucho más motivado con estos talleres que con los libros tradicionales." }
                ].map((t, i) => (
                  <div key={i} className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm relative">
                    <div className="flex gap-1 text-yellow-400 mb-4">
                      {[1,2,3,4,5].map(s => <Star key={s} size={16} fill="currentColor" />)}
                    </div>
                    <p className="text-slate-600 mb-8 italic">"{t.text}"</p>
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-black">{t.name[0]}</div>
                       <div>
                         <p className="font-black text-slate-900 text-sm leading-none">{t.name}</p>
                         <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest mt-1">{t.role}</p>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ¿Es para ti? */}
          <section className="py-24 bg-white px-4">
             <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-center">
                <div className="bg-blue-600 p-12 rounded-[50px] text-white shadow-2xl relative overflow-hidden">
                   <Target size={120} className="absolute -bottom-10 -right-10 opacity-10" />
                   <h2 className="text-3xl font-black mb-6">Este libro es para ti si...</h2>
                   <div className="space-y-4">
                     {[
                       "Eres docente y buscas innovar en pedagogía.",
                       "Quieres conectar las matemáticas con la realidad.",
                       "Buscas material listo para usar en Quinto Grado.",
                       "Deseas implementar los ODS en tu currículo.",
                       "Crees que la educación debe ser transformadora."
                     ].map((item, i) => (
                       <div key={i} className="flex items-center gap-3">
                         <CheckCircle className="text-blue-200" size={20} />
                         <span className="font-bold">{item}</span>
                       </div>
                     ))}
                   </div>
                </div>
                <div>
                   <h2 className="text-4xl font-black mb-6 tracking-tighter">Sobre el Autor</h2>
                   <p className="text-slate-500 text-lg leading-relaxed mb-6 font-medium">
                     <strong>Adonay Jaramillo Garrido</strong> es un pedagogo e investigador dedicado a la Educación Matemática Crítica. Con el Proyecto MAPEM, busca dotar a los docentes de herramientas que unan la rigurosidad lógica con el compromiso social.
                   </p>
                   <div className="inline-block bg-slate-100 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest text-slate-400">
                     Registro: Libro 10 • Tomo 803 • Partida 288
                   </div>
                </div>
             </div>
          </section>

          {/* FAQ */}
          <section className="py-24 bg-slate-50 px-4">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl font-black text-center mb-12 uppercase tracking-tighter">Preguntas Frecuentes</h2>
              <div className="space-y-4">
                {faqs.map((f, i) => (
                  <div key={i} className="bg-white border-2 border-slate-100 rounded-3xl overflow-hidden shadow-sm transition-all">
                    <button 
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full p-6 text-left flex justify-between items-center hover:bg-slate-50 transition-colors"
                    >
                      <span className="font-bold text-slate-800">{f.q}</span>
                      <ChevronDown className={`text-slate-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                    </button>
                    {openFaq === i && <div className="p-6 bg-slate-50 text-slate-600 border-t-2 border-slate-100 font-medium animate-in slide-in-from-top-2">{f.a}</div>}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA Final */}
          <section className="py-24 px-4 text-center">
             <div className="max-w-4xl mx-auto bg-slate-900 rounded-[60px] p-16 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-600/20 to-transparent"></div>
                <h2 className="text-5xl font-black mb-6 tracking-tighter relative z-10">¿Listo para transformar tu aula?</h2>
                <p className="text-slate-400 text-xl mb-12 max-w-2xl mx-auto relative z-10 font-medium">Únete a cientos de docentes que ya están aplicando la Educación Matemática Crítica con éxito.</p>
                <div className="flex flex-col items-center gap-8 relative z-10">
                    <div className="text-7xl font-black">$10.00 <span className="text-xl font-medium opacity-50 uppercase tracking-widest">USD</span></div>
                    <button onClick={() => setStep('payment')} className="bg-blue-600 text-white px-16 py-6 rounded-3xl text-2xl font-black hover:bg-blue-700 transition-all shadow-2xl hover:scale-105 active:scale-95">
                      ¡ADQUIRIR MI COPIA AHORA!
                    </button>
                </div>
             </div>
          </section>

          {/* WhatsApp Flotante */}
          <a href={`https://wa.me/${myPaymentData.whatsapp}`} target="_blank" className="fixed bottom-10 right-10 bg-green-500 text-white p-5 rounded-full shadow-2xl z-50 hover:scale-110 active:scale-95 transition-transform flex items-center justify-center">
            <MessageCircle size={35} fill="currentColor" />
          </a>
        </main>
      )}

      {/* FLUJO DE PAGO */}
      {step === 'payment' && (
        <div className="max-w-2xl mx-auto py-16 px-4 animate-in slide-in-from-bottom-10">
          {!selectedMethod ? (
            <div className="space-y-4">
              <h2 className="text-4xl font-black mb-10 text-center tracking-tighter">Método de Pago</h2>
              <div className="grid gap-4">
                {paymentMethods.map(m => (
                  <button key={m.id} onClick={() => setSelectedMethod(m)} className="w-full flex items-center justify-between p-7 bg-white rounded-[35px] border-2 border-slate-100 hover:border-blue-500 transition-all shadow-sm group">
                    <div className="flex items-center gap-5">
                      <div className={`${m.color} text-white p-4 rounded-2xl shadow-lg`}>{m.icon}</div>
                      <span className="font-black text-xl text-slate-800">{m.name}</span>
                    </div>
                    <ChevronRight className="text-slate-300" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-[45px] shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95">
              <div className={`${selectedMethod.color} p-12 text-white flex justify-between items-end`}>
                <button onClick={() => setSelectedMethod(null)} className="text-xs font-black uppercase mb-2 underline opacity-80">← Volver</button>
                <div className="text-4xl font-black">$10.00</div>
              </div>
              <div className="p-12 space-y-10">
                <div className="bg-blue-50 p-6 rounded-3xl text-blue-900 border-2 border-blue-100 flex gap-4">
                  <AlertCircle size={24} className="flex-shrink-0 text-blue-600" />
                  <p className="font-bold">{selectedMethod.instructions}</p>
                </div>
                <div className="bg-slate-900 p-10 rounded-[40px] text-center shadow-xl">
                  <p className="text-xs font-black text-blue-400 uppercase mb-4 tracking-[0.3em]">Enviar Pago Aquí</p>
                  <p className="text-2xl font-black text-white break-all font-mono tracking-tighter">{myPaymentData[selectedMethod.id]}</p>
                  <button onClick={() => copyToClipboard(myPaymentData[selectedMethod.id])} className="mt-8 px-10 py-4 bg-white/10 text-white rounded-2xl font-black flex items-center gap-2 mx-auto hover:bg-white/20 transition-all">
                    {isCopying ? <CheckCircle size={20} className="text-green-400" /> : <Copy size={20} />} 
                    {isCopying ? "¡Copiado!" : "Copiar Datos"}
                  </button>
                </div>
                <div className="space-y-6">
                  <input 
                    type="text" value={reference} onChange={(e) => setReference(e.target.value)}
                    placeholder="Escribe tu Referencia"
                    className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-3xl outline-none focus:border-blue-600 font-bold text-lg"
                  />
                  <button onClick={handleConfirmPayment} className="w-full bg-blue-600 text-white p-7 rounded-[32px] font-black text-2xl hover:bg-blue-700 shadow-2xl transition-all">
                    INFORMAR PAGO
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {step === 'pending' && (
        <div className="max-w-xl mx-auto py-32 text-center px-4">
          <div className="relative w-32 h-32 mx-auto mb-12 flex items-center justify-center">
            <div className="absolute inset-0 border-8 border-yellow-100 rounded-full"></div>
            <div className="absolute inset-0 border-8 border-yellow-500 rounded-full border-t-transparent animate-spin"></div>
            <Clock size={48} className="text-yellow-600" />
          </div>
          <h2 className="text-4xl font-black mb-6 uppercase tracking-tighter">Verificando Pago</h2>
          <p className="text-slate-500 text-xl font-medium mb-12 italic">
            "Jose está verificando tu pago manualmente. El botón de descarga aparecerá aquí automáticamente al terminar."
          </p>
          <a href={`https://wa.me/${myPaymentData.whatsapp}?text=Hola%20Jose,%20acabo%20de%20pagar%20MAPEM%20con%20referencia%20${reference}`} target="_blank" className="bg-green-500 text-white px-8 py-5 rounded-[30px] font-black flex items-center justify-center gap-3 shadow-xl">
             <MessageCircle size={24} /> Avisar por WhatsApp
          </a>
        </div>
      )}

      {step === 'success' && (
        <div className="max-w-3xl mx-auto py-24 text-center px-4 animate-in zoom-in-95">
          <div className="w-32 h-32 bg-green-100 text-green-600 rounded-[40px] flex items-center justify-center mx-auto mb-10 shadow-inner">
            <CheckCircle size={64} />
          </div>
          <h1 className="text-6xl font-black mb-6 uppercase tracking-tighter">¡PAGO APROBADO!</h1>
          <p className="text-slate-500 text-xl font-medium mb-12 italic">Gracias por tu compra. Ya puedes descargar el material oficial.</p>
          <div className="bg-slate-900 p-16 rounded-[60px] shadow-2xl border-4 border-white/5 group">
              <Download className="text-blue-500 w-24 h-24 mx-auto mb-10 animate-bounce" />
              <button 
                onClick={() => window.open(myPaymentData.archivoLibro, '_blank')}
                className="w-full bg-blue-600 text-white px-10 py-7 rounded-[35px] text-3xl font-black hover:bg-blue-700 transition-all flex items-center justify-center gap-4 shadow-2xl"
              >
                DESCARGAR LIBRO <ExternalLink size={32} />
              </button>
          </div>
        </div>
      )}

      {/* PANEL DE ADMINISTRACIÓN */}
      {step === 'admin' && (
        <div className="max-w-4xl mx-auto py-16 px-4">
          {!isAdminAuthenticated ? (
            <div className="max-w-md mx-auto bg-white p-12 rounded-[50px] shadow-2xl text-center border">
              <Lock className="mx-auto mb-8 text-slate-200" size={60} />
              <h2 className="text-4xl font-black mb-10 tracking-tighter uppercase font-mono tracking-widest">Admin Panel</h2>
              <input 
                type="password" value={adminPass} onChange={(e) => setAdminPass(e.target.value)}
                placeholder="Contraseña"
                className="w-full p-6 bg-slate-50 border-4 border-slate-100 rounded-3xl mb-8 text-center text-2xl font-black outline-none focus:border-blue-600 transition-all shadow-inner"
              />
              <button onClick={() => { if(adminPass === myPaymentData.adminSecret) setIsAdminAuthenticated(true); else alert("Acceso Denegado"); }} className="w-full bg-slate-900 text-white p-6 rounded-3xl font-black text-xl hover:bg-blue-600 shadow-xl transition-colors">Entrar al Sistema</button>
              <button onClick={() => setStep('landing')} className="mt-8 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-800">Volver a la web</button>
            </div>
          ) : (
            <div className="space-y-10 animate-in fade-in">
              <div className="flex justify-between items-end border-b pb-8">
                <h2 className="text-5xl font-black tracking-tighter text-slate-900 uppercase">Solicitudes</h2>
                <button onClick={() => setIsAdminAuthenticated(false)} className="bg-red-50 text-red-600 px-6 py-3 rounded-2xl font-black text-xs uppercase shadow-sm">Cerrar Sesión</button>
              </div>
              <div className="grid gap-6">
                {allPayments.length === 0 && <div className="text-center py-32 text-slate-300 font-black text-3xl italic uppercase tracking-widest">No hay registros de ventas</div>}
                {allPayments.sort((a,b) => b.createdAt?.seconds - a.createdAt?.seconds).map(p => (
                  <div key={p.id} className="bg-white p-10 rounded-[40px] border-2 border-slate-50 shadow-sm flex flex-col md:flex-row justify-between items-center gap-8 hover:shadow-lg transition-all">
                    <div className="text-center md:text-left">
                      <div className="flex items-center justify-center md:justify-start gap-4 mb-4">
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase text-white shadow-md ${p.status === 'approved' ? 'bg-green-500' : 'bg-orange-500 animate-pulse'}`}>
                          {p.status}
                        </span>
                        <span className="text-xs font-black text-slate-300 uppercase tracking-widest">{p.method}</span>
                      </div>
                      <p className="text-3xl font-black text-slate-900 font-mono tracking-tighter break-all">{p.reference}</p>
                      <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">FECHA: {p.createdAt ? new Date(p.createdAt.seconds * 1000).toLocaleString() : 'Reciente'}</p>
                    </div>
                    {p.status === 'pending' ? (
                      <button onClick={() => approvePayment(p.id)} className="bg-green-600 text-white px-10 py-5 rounded-[25px] font-black text-lg hover:bg-green-700 flex items-center gap-4 shadow-xl shadow-green-100 hover:scale-105 transition-all">
                        <CheckCircle size={24} /> LIBERAR LIBRO
                      </button>
                    ) : (
                      <div className="text-green-600 font-black flex items-center gap-3 bg-green-50 px-8 py-4 rounded-[25px]">
                        <ShieldCheck size={24} /> LIBRO ENVIADO
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="py-24 bg-slate-900 mt-20 text-center px-4 relative overflow-hidden">
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl"></div>
        <p className="text-white text-sm font-black mb-2 uppercase tracking-[0.4em] relative z-10">© 2024 PROYECTO MAPEM</p>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest leading-loose relative z-10">Adonay Jaramillo Garrido • Pedagogía Crítica y Justicia Social • Registro 288</p>
      </footer>
    </div>
  );
}