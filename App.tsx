import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, CircleDollarSign, Handshake, Swords, Compass, ArrowLeft, Trophy, Home, Star } from 'lucide-react';
import { submitRegistration, saveResult, fetchLeaderboard, clearLeaderboard } from './lib/firebase';

const CATEGORIES = [
  { id: 'globalization', name: 'Globalización', color: '#EC4899', bg: '#9D174D', icon: Globe, image: '/char-globalization.png' },
  { id: 'economy', name: 'Economía', color: '#3B82F6', bg: '#1E40AF', icon: CircleDollarSign, image: '/char-economy.png' },
  { id: 'diplomacy', name: 'Diplomacia', color: '#10B981', bg: '#065F46', icon: Handshake, image: '/char-diplomacy.png' },
  { id: 'history', name: 'Historia', color: '#F59E0B', bg: '#B45309', icon: Swords, image: '/char-history.png' },
  { id: 'geopolitics', name: 'Geopolítica', color: '#8B5CF6', bg: '#5B21B6', icon: Compass, image: '/char-geopolitics.png' },
];

export type ScreenState = 'registration' | 'home' | 'question' | 'rank';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('registration');
  const [activeCategory, setActiveCategory] = useState<typeof CATEGORIES[0] | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const [hasPlayed, setHasPlayed] = useState(false);

  const spinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    
    const randIndex = Math.floor(Math.random() * CATEGORIES.length);
    const selected = CATEGORIES[randIndex];
    
    const targetAngle = 360 - (randIndex * 72 + 36);
    const currentMod = rotation % 360;
    let diff = targetAngle - currentMod;
    if (diff <= 0) diff += 360;
    
    // Add 5 full rotations to make it spin fast
    const newRotation = Math.round(rotation + 1800 + diff);
    setRotation(newRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setActiveCategory(selected);
      setScreen('question');
    }, 3200);
  };

  return (
    <div className="font-sans text-white overflow-x-hidden relative selection:bg-indigo-500/30 min-h-screen">
      <AnimatePresence mode="wait">
        {screen === 'registration' ? (
          <RegistrationScreen key="registration" onComplete={(id) => { setUserId(id); setScreen('home'); }} />
        ) : screen === 'home' ? (
          <HomeScreen key="home" hasPlayed={hasPlayed} onSpin={spinWheel} rotation={rotation} onNavigate={setScreen} />
        ) : screen === 'rank' ? (
          <RankScreen key="rank" onNavigate={setScreen} />
        ) : (
          <QuestionScreen key="question" userId={userId!} onComplete={() => setHasPlayed(true)} category={activeCategory!} onBack={() => setScreen('home')} />
        )}
      </AnimatePresence>
    </div>
  );
}

function RegistrationScreen({ onComplete }: { key?: string, onComplete: (userId: string) => void }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (firstName.trim() && lastName.trim() && !isLoading) {
      setIsLoading(true);
      setError(null);
      try {
        const id = await submitRegistration(firstName, lastName, email);
        onComplete(id);
      } catch (err: unknown) {
        console.error(err);
        setError('Ocurrió un error al guardar los datos. Intenta nuevamente.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0, x: -100 }}
      className="min-h-screen bg-[#2D1B69] flex flex-col items-center justify-center p-6 relative overflow-x-hidden"
    >
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_50%_0%,#4F46E5,transparent)]"></div>
      
      {/* Title */}
      <h1 className="text-3xl font-black italic tracking-widest text-white uppercase drop-shadow-sm mb-2 z-10">UCCuyo</h1>
      <p className="text-[10px] sm:text-xs text-white/80 font-bold uppercase tracking-[0.2em] mb-12 text-center z-10">Lic. En Relaciones Internacionales</p>

      {/* Form */}
      <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-4 z-10">
        
        <div className="bg-white/10 backdrop-blur-md p-6 sm:p-8 rounded-[2rem] border border-white/20 shadow-2xl w-full flex flex-col gap-4">
          <h2 className="text-2xl font-black text-white mb-4 text-center tracking-tight">¡Bienvenido!</h2>
          
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-200 text-xs p-3 rounded-lg text-center">
              {error}
            </div>
          )}
          
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-white/70 uppercase tracking-[0.15em] pl-1">Nombre *</label>
            <input 
              type="text" 
              value={firstName} 
              onChange={(e) => setFirstName(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-white/30 focus:outline-none focus:border-indigo-400 focus:bg-white/10 transition-all font-semibold"
              placeholder="Tu nombre"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-white/70 uppercase tracking-[0.15em] pl-1">Apellido *</label>
            <input 
              type="text" 
              value={lastName} 
              onChange={(e) => setLastName(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-white/30 focus:outline-none focus:border-indigo-400 focus:bg-white/10 transition-all font-semibold"
              placeholder="Tu apellido"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-white/70 uppercase tracking-[0.15em] pl-1 flex items-center gap-1">
              Gmail <span className="opacity-50 text-[8px] font-medium tracking-normal capitalize">(Opcional)</span>
            </label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-white/30 focus:outline-none focus:border-indigo-400 focus:bg-white/10 transition-all font-semibold"
              placeholder="tu@gmail.com"
            />
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className={`w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest py-4 rounded-2xl shadow-[0_6px_0_0_#4338CA] transition-all mt-6 ${!isLoading && 'active:shadow-none active:translate-y-[6px]'} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isLoading ? 'Comenzando...' : 'Comenzar'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}

function HomeScreen({ onSpin, rotation, onNavigate, hasPlayed }: { key?: string, onSpin: () => void, rotation: number, onNavigate: (screen: ScreenState) => void, hasPlayed: boolean }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0, x: -100 }}
      className="min-h-screen bg-[#2D1B69] pb-24 flex flex-col items-center relative overflow-x-hidden"
    >
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_50%_0%,#4F46E5,transparent)]"></div>

      <header className="w-full h-20 px-6 xl:px-8 flex items-center justify-center z-10 border-b border-white/10 bg-black/20 backdrop-blur-md">
        <div className="flex flex-col items-center text-center">
            <h1 className="text-2xl font-black italic tracking-widest text-white uppercase drop-shadow-sm">UCCuyo</h1>
            <p className="text-[10px] text-white/80 font-bold uppercase tracking-[0.2em] mt-1 text-center">Lic. En Relaciones Internacionales</p>
        </div>
      </header>

      <main className="flex-1 w-full max-w-lg px-4 mt-8 flex flex-col items-center z-10">
        
        {/* Roulette Wheel Container */}
        <div className="relative w-[300px] aspect-square flex items-center justify-center mb-8 drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          {/* Arrow Pointer */}
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-30 w-12 h-14 drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]">
            <svg viewBox="0 0 100 100" className="w-full h-full fill-white">
              <path d="M50 100 L10 20 L90 20 Z" />
            </svg>
          </div>
          
          <div 
            className={`w-full h-full rounded-full relative border-[10px] border-indigo-950 shadow-[0_0_80px_rgba(0,0,0,0.4),inset_0_0_40px_rgba(0,0,0,0.5)] bg-indigo-950 overflow-hidden ${hasPlayed ? 'cursor-not-allowed opacity-80' : 'cursor-pointer active:scale-95 transition-transform'}`} 
            onClick={hasPlayed ? undefined : onSpin}
          >
            <motion.div 
              className="w-full h-full rounded-full relative"
              animate={{ rotate: rotation }}
              transition={{ duration: 3.2, type: 'tween', ease: 'circOut' }}
            >
              <div 
                className="absolute inset-0" 
                style={{ 
                  background: `conic-gradient(
                    ${CATEGORIES[0].color} 0 72deg, 
                    ${CATEGORIES[1].color} 72deg 144deg, 
                    ${CATEGORIES[2].color} 144deg 216deg, 
                    ${CATEGORIES[3].color} 216deg 288deg, 
                    ${CATEGORIES[4].color} 288deg 360deg
                  )` 
                }}
              ></div>

              {/* Separators */}
              {CATEGORIES.map((_, i) => (
                <div 
                  key={`sep-${i}`}
                  className="absolute top-0 bottom-1/2 left-1/2 w-[6px] bg-indigo-950 -translate-x-1/2 origin-bottom z-10"
                  style={{ transform: `translateX(-50%) rotate(${i * 72}deg)` }}
                />
              ))}

              {/* Curved Texts */}
              <svg viewBox="0 0 300 300" className="absolute inset-0 w-full h-full pointer-events-none z-20">
                <defs>
                  <path id="text-arc" d="M 72 150 A 78 78 0 0 1 228 150" fill="none" />
                </defs>
                {CATEGORIES.map((cat, i) => {
                  const angle = i * 72 + 36;
                  return (
                    <g key={`curvetext-${i}`} transform={`rotate(${angle}, 150, 150)`}>
                      <text className="font-black uppercase tracking-wide fill-white" style={{ fontSize: '10.5px', filter: 'drop-shadow(0px 2px 2px rgba(0,0,0,0.5))' }} textAnchor="middle">
                        <textPath href="#text-arc" startOffset="50%">
                          {cat.name}
                        </textPath>
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Icons */}
              {CATEGORIES.map((cat, i) => {
                const Icon = cat.icon;
                return (
                  <div 
                    key={`icon-${i}`}
                    className="absolute top-0 bottom-1/2 left-1/2 w-24 -ml-12 origin-bottom z-20 flex flex-col items-center justify-start pt-[14px]"
                    style={{ transform: `rotate(${i * 72 + 36}deg)` }}
                  >
                    <div className="w-11 h-11 rounded-full border-2 border-white flex items-center justify-center bg-black/10 shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                      <Icon size={22} className="text-white drop-shadow-sm" />
                    </div>
                  </div>
                );
              })}
            </motion.div>
            
            {/* Center SPIN mask to hide the rotating center */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none drop-shadow-lg z-30">
                <div className="w-[84px] h-[84px] bg-white rounded-full border-[6px] border-indigo-950 flex flex-col items-center justify-center shadow-xl">
                   <span className="text-indigo-950 font-black tracking-tight text-xl uppercase relative top-0.5">{hasPlayed ? "..." : "Girar"}</span>
                </div>
            </div>
          </div>
          
          {hasPlayed && (
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 bg-black/80 backdrop-blur-md px-6 py-4 rounded-3xl border border-white/20 whitespace-nowrap">
                <span className="text-white font-black uppercase tracking-widest">Ya jugaste</span>
             </div>
          )}
        </div>


        {/* Category Characters Banner */}
        <div className="w-full max-w-[340px] mt-24 mb-6 relative flex flex-col items-center">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-white text-[10px] font-black uppercase tracking-widest px-6 py-2 rounded-full border-2 border-white/20 shadow-lg whitespace-nowrap z-20">
                ¡Ponte a prueba!
            </div>
            
            {/* Glowing backdrop removed, now individual clean PNGs */}
            
            <div className="w-full flex justify-center items-center h-[140px] relative z-10 pointer-events-none mt-0">
                {CATEGORIES.map((cat, i) => {
                  const zIndex = i === 2 ? 10 : (i === 1 || i === 3) ? 20 : 30;
                  
                  // Todos de un tamaño unificado, la brújula index 4 la hacemos más grande para compensar su margen
                  let scale = 'scale-[1.3]';
                  if (i === 4) scale = 'scale-[1.6]';
                  // if (i === 2) scale = 'scale-[1.35]'; // Opcional para el diploma
                  
                  // Alineados horizontalmente (y=0), el diploma (2) un poco más abajo
                  const translateY = i === 2 ? 'translate-y-2' : '-translate-y-2';
                  
                  return (
                    <img 
                      key={`banner-char-${i}`}
                      src={cat.image} 
                      className={`w-28 h-28 object-contain -mx-8 drop-shadow-[0_12px_15px_rgba(0,0,0,0.5)] transform ${translateY} ${scale} transition-transform pointer-events-auto shrink-0`} 
                      style={{ zIndex }}
                      alt={cat.name} 
                    />
                  );
                })}
            </div>
        </div>

      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-center gap-12 items-center h-24 bg-black/40 backdrop-blur-lg border-t border-white/10 z-50 px-6">
        <NavButton icon={Home} label="Inicio" active onClick={() => onNavigate('home')} />
        <NavButton icon={Trophy} label="Rango" onClick={() => onNavigate('rank')} badge={2} />
      </nav>
    </motion.div>
  );
}

function NavButton({ icon: Icon, label, active = false, badge, onClick }: { icon: React.ElementType, label: string, active?: boolean, badge?: number, onClick?: () => void }) {
  return (
    <button className="flex flex-col items-center group cursor-pointer" onClick={onClick}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors relative ${active ? 'bg-indigo-500 shadow-[0_4px_0_0_#4338CA] group-active:translate-y-1 group-active:shadow-none' : 'bg-white/10 group-hover:bg-white/20'}`}>
        <Icon size={24} className="text-white" />
        {badge && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[8px] font-bold flex items-center justify-center border-2 border-indigo-500 text-white">
            {badge}
          </div>
        )}
      </div>
      <span className={`text-[10px] font-bold uppercase mt-1 ${active ? 'text-indigo-300' : 'text-white/60'}`}>{label}</span>
    </button>
  );
}

function QuestionScreen({ category, onBack, userId, onComplete }: { key?: string, category: typeof CATEGORIES[0], onBack: () => void, userId: string, onComplete: () => void }) {
  const [difficulty, setDifficulty] = useState<'easy' | 'hard' | null>(null);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [question, setQuestion] = useState<any>(null);
  const [result, setResult] = useState<'correct' | 'incorrect' | null>(null);

  useEffect(() => {
     if (difficulty) {
        import('./lib/questions').then(({ QUESTIONS }) => {
           const availableQuestions = QUESTIONS.filter(q => q.categoryId === category.id && q.difficulty === difficulty);
           const randomQuestion = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
           
           // Shuffle options
           if (randomQuestion) {
             const shuffledOptions = [...randomQuestion.options].sort(() => Math.random() - 0.5);
             setQuestion({ ...randomQuestion, options: shuffledOptions });
           }
        });
     }
  }, [difficulty, category.id]);

  const handleSelect = async (id: number) => {
    setSelectedOpt(id);
    const isCorrect = question.options.find((o: any) => o.id === id)?.isCorrect;
    
    if (userId) {
       await saveResult(userId, difficulty as 'easy'|'hard', !!isCorrect);
    }
    
    setTimeout(() => {
      setResult(isCorrect ? 'correct' : 'incorrect');
      onComplete();
    }, 1500);
  };

  if (result) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} 
        animate={{ opacity: 1, scale: 1 }} 
        exit={{ opacity: 0 }}
        className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6`}
        style={{ backgroundColor: result === 'correct' ? '#064E3B' : '#7F1D1D' }}
      >
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_50%_0%,white,transparent_60%)]"></div>
        
        <div className="z-10 flex flex-col items-center text-center w-full max-w-sm">
           {result === 'correct' ? (
             <>
               <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(16,185,129,0.5)] border-4 border-emerald-300">
                 <Star className="text-white w-12 h-12" fill="currentColor" />
               </div>
               <h2 className="text-4xl font-black text-white uppercase tracking-widest mb-4 drop-shadow-md">
                 ¡Felicitaciones!
               </h2>
               <p className="text-emerald-100 font-bold text-xl mb-12">
                 Podés reclamar tu premio
               </p>
             </>
           ) : (
             <>
               <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(220,38,38,0.5)] border-4 border-red-400">
                 <span className="text-white text-6xl font-black leading-none mb-3">×</span>
               </div>
               <h2 className="text-3xl font-black text-white uppercase tracking-widest mb-12 drop-shadow-md">
                 ¡Buena suerte<br/>la próxima!
               </h2>
             </>
           )}
           
           <button 
             onClick={onBack}
             className="w-full bg-white text-black font-black text-xl uppercase tracking-widest py-5 rounded-2xl shadow-[0_8px_0_0_#CBD5E1] active:translate-y-[8px] active:shadow-none transition-all"
           >
             Volver
           </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 100 }} 
      animate={{ opacity: 1, x: 0 }} 
      exit={{ opacity: 0 }}
      className={`min-h-screen flex flex-col items-center pb-24 relative overflow-x-hidden`}
      style={{ backgroundColor: '#2D1B69' }}
    >
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_50%_0%,#4F46E5,transparent_60%)]"></div>

      <header 
        className="w-full z-50 flex items-center justify-between px-6 h-20 bg-black/20 backdrop-blur-md border-b border-white/10"
      >
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="text-white hover:bg-white/20 p-2 rounded-xl border border-transparent hover:border-white/20 transition-colors">
            <ArrowLeft size={24} />
          </button>
          <div className="flex flex-col">
            <h1 className="font-bold text-white/50 text-[10px] tracking-[0.2em] uppercase">Categoría</h1>
            <h2 className="font-black text-white text-sm tracking-wide uppercase line-clamp-1" style={{ color: category.color }}>{category.name}</h2>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md flex flex-col items-center pt-8 px-6 relative z-10">
        
        {/* Character Image without solid white box */}
        <div className="relative w-48 h-48 flex items-center justify-center z-10 -mb-8">
            {/* Magical Glow behind character */}
            <div className="absolute inset-8 bg-white/40 blur-3xl rounded-full z-0 pointer-events-none" />
            
            <div className="w-full h-full relative z-10 flex items-center justify-center pointer-events-none">
               <img 
                 src={category.image} 
                 alt="Character" 
                 className="w-full h-full object-contain absolute drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)]"
               />
            </div>
         </div>

         {!difficulty ? (
           <div className="w-full flex flex-col items-center gap-6 mt-12 z-20">
             <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 shadow-2xl w-full text-center">
               <h3 className="font-black text-xl italic text-white mb-2 uppercase tracking-wide">Elige la Dificultad</h3>
               <p className="text-white/70 text-xs font-bold mb-6 tracking-wide">Selecciona qué tan difícil será la pregunta para esta categoría.</p>
               
               <div className="flex flex-col gap-4">
                 <button onClick={() => setDifficulty('easy')} className="w-full relative py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-500 font-black text-white text-lg uppercase tracking-widest shadow-[0_6px_0_0_#065F46] hover:-translate-y-1 hover:shadow-[0_8px_0_0_#065F46] active:translate-y-[6px] active:shadow-none transition-all">
                    Fácil
                 </button>
                 <button onClick={() => setDifficulty('hard')} className="w-full relative py-4 rounded-2xl bg-gradient-to-r from-[#EC4899] to-[#E11D48] font-black text-white text-lg uppercase tracking-widest shadow-[0_6px_0_0_#9D174D] hover:-translate-y-1 hover:shadow-[0_8px_0_0_#9D174D] active:translate-y-[6px] active:shadow-none transition-all mt-2">
                    Difícil
                 </button>
               </div>
             </div>
           </div>
         ) : question ? (
           <>
             {/* Speech Bubble / Question */}
             <div className="w-full bg-white px-8 py-10 rounded-[2rem] shadow-[0_12px_40px_rgba(0,0,0,0.5),inset_0_4px_0_rgba(255,255,255,0.5)] mb-10 z-0 relative border-b-8 border-slate-200">
                {/* Arrow tail */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[20px] border-r-[20px] border-b-[20px] border-transparent border-b-white drop-shadow-sm" />
                <p className="font-sans text-[#2D1B69] text-center text-xl leading-tight font-black tracking-tight text-pretty">
                    {question.text}
                </p>
             </div>

             {/* Options */}
             <div className="w-full flex flex-col gap-4">
                {question.options.map((opt: any, i: number) => {
                  const isSelected = selectedOpt === opt.id;
                  let btnClass = 'bg-white shadow-[0_8px_0_0_#CBD5E1] text-[#2D1B69] border border-slate-200 active:shadow-none active:translate-y-2 hover:bg-slate-50';
                  let badgeClass = 'bg-indigo-100 text-indigo-700';
                  
                  if (isSelected || (selectedOpt !== null && opt.isCorrect)) {
                    if (opt.isCorrect) {
                      btnClass = 'bg-green-500 shadow-[0_8px_0_0_#065F46] text-white border border-green-400 translate-y-2 pointer-events-none';
                      badgeClass = 'bg-green-600 text-white';
                    } else if (isSelected) {
                      btnClass = 'bg-red-500 shadow-[0_8px_0_0_#991B1B] text-white border border-red-400 translate-y-2 pointer-events-none';
                      badgeClass = 'bg-red-600 text-white';
                    }
                  }

                  return (
                    <button 
                      key={opt.id}
                      onClick={() => handleSelect(opt.id)}
                      disabled={selectedOpt !== null}
                      className={`w-full py-4 pr-6 pl-4 rounded-[20px] font-black text-[1.05rem] flex items-center text-left transition-all duration-200 ${btnClass} group`}
                    >
                       <div className={`w-12 h-12 flex items-center justify-center rounded-xl mr-4 font-black font-sans shrink-0 uppercase tracking-widest ${badgeClass} group-active:scale-95 transition-transform`}>
                         {['A', 'B', 'C', 'D'][i]}
                       </div>
                       <span className="flex-1 font-sans leading-snug tracking-tight">{opt.text}</span>
                    </button>
                  );
                })}
             </div>
           </>
         ) : null}
      </main>
    </motion.div>
  );
}

function RankScreen({ onNavigate }: { key?: string, onNavigate: (screen: ScreenState) => void }) {
  const [difficulty, setDifficulty] = useState<'easy' | 'hard'>('hard');
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  
  useEffect(() => {
    fetchLeaderboard().then(data => {
       const answeredUsers = data.filter((u: any) => u.difficulty); // Only those who answered
       setUsers(answeredUsers);
       setIsLoading(false);
    });
  }, []);

  const filteredUsers = users.filter(u => u.difficulty === difficulty).sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Nombre,Apellido,Email,Dificultad,Correcto\n"
      + users.map(e => `${e.firstName},${e.lastName},${e.email || ''},${e.difficulty},${e.isCorrect ? 'Sí' : 'No'}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "resultados_ruleta.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAdminAuth = () => {
    if (isAdmin) {
      setIsAdmin(false);
      return;
    }
    const pwd = window.prompt("Para acceder a las opciones de administrador, ingresa la contraseña:");
    if (pwd === "veltro") {
      setIsAdmin(true);
    } else if (pwd !== null) {
      window.alert("Contraseña incorrecta.");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0, x: -100 }}
      className="min-h-screen bg-[#2D1B69] pb-24 flex flex-col items-center relative overflow-x-hidden"
    >
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_50%_0%,#EC4899,transparent)]"></div>
      
      <header className="w-full h-20 px-6 xl:px-8 flex items-center justify-center z-10 border-b border-white/10 bg-black/20 backdrop-blur-md">
        <div className="flex flex-col items-center text-center">
            <h1 
              className="text-2xl font-black italic tracking-widest text-white uppercase drop-shadow-sm cursor-pointer"
              onClick={handleAdminAuth}
            >
              Rango
            </h1>
        </div>
      </header>

      <main className="flex-1 w-full max-w-lg px-4 mt-8 flex flex-col items-center z-10">
        
        {/* Difficulty Tabs */}
        <div className="w-full bg-white/5 backdrop-blur-md rounded-2xl p-1.5 flex mb-6">
          <button 
            onClick={() => setDifficulty('easy')}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${difficulty === 'easy' ? 'bg-indigo-500 text-white shadow-lg' : 'text-white/50 hover:text-white hover:bg-white/5'}`}
          >
            Fácil
          </button>
          <button 
            onClick={() => setDifficulty('hard')}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${difficulty === 'hard' ? 'bg-[#EC4899] text-white shadow-lg' : 'text-white/50 hover:text-white hover:bg-white/5'}`}
          >
            Difícil
          </button>
        </div>
        
        {isAdmin && (
          <div className="w-full flex gap-2 mb-6">
            <button 
              onClick={handleExport}
              className="flex-1 bg-emerald-500/20 text-emerald-300 font-bold text-xs uppercase tracking-widest py-3 rounded-xl border border-emerald-500/30 hover:bg-emerald-500/30 transition-all"
            >
               Descargar CSV
            </button>
            
            <button 
              onClick={async () => {
                if (window.confirm("¿Seguro que deseas eliminar todos los registros? Esta acción no se puede deshacer.")) {
                   setIsLoading(true);
                   await clearLeaderboard();
                   setUsers([]);
                   setIsLoading(false);
                }
              }}
              className="flex-1 bg-red-500/20 text-red-300 font-bold text-xs uppercase tracking-widest py-3 rounded-xl border border-red-500/30 hover:bg-red-500/30 transition-all"
            >
               Limpiar BD
            </button>
          </div>
        )}

        {/* Leaderboard */}
        <div className="w-full flex flex-col gap-3">
          {isLoading ? (
             <div className="text-white/50 text-center text-xs uppercase font-bold tracking-widest">Cargando...</div>
          ) : filteredUsers.length === 0 ? (
             <div className="text-white/50 text-center text-xs uppercase font-bold tracking-widest">Aún no hay respuestas en esta pestaña</div>
          ) : filteredUsers.map((user, index) => (
            <div key={user.id} className={`w-full flex items-center p-4 rounded-2xl border ${index === 0 ? 'bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-yellow-500/50' : index === 1 ? 'bg-gradient-to-r from-gray-300/20 to-gray-400/20 border-gray-400/30' : index === 2 ? 'bg-gradient-to-r from-amber-700/20 to-amber-800/20 border-amber-700/30' : 'bg-white/5 border-white/10'} backdrop-blur-sm`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black mr-4 ${index === 0 ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20' : index === 1 ? 'bg-gray-300 text-black shadow-lg shadow-gray-400/20' : index === 2 ? 'bg-amber-700 text-white shadow-lg shadow-amber-800/20' : 'bg-white/10 text-white/50'}`}>
                {index + 1}
              </div>
              <div className="flex-1 font-bold text-white text-sm">
                {user.firstName} {user.lastName}
              </div>
              <div className={`font-black text-xs uppercase tracking-widest px-3 py-1 rounded-lg ${user.isCorrect ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                {user.isCorrect ? 'Correcto' : 'Incorrecto'}
              </div>
            </div>
          ))}
        </div>

      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-center gap-12 items-center h-24 bg-black/40 backdrop-blur-lg border-t border-white/10 z-50 px-6">
        <NavButton icon={Home} label="Inicio" onClick={() => onNavigate('home')} />
        <NavButton icon={Trophy} label="Rango" active badge={2} onClick={() => onNavigate('rank')} />
      </nav>
    </motion.div>
  );
}
