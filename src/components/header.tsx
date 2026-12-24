"use client";

import React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun, ShoppingBag, X as CloseIcon, Volume1, Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useSettings } from "@/components/settings-provider";
import { useCart } from "@/components/cart-provider";
import { useCurrency } from "@/components/currency-provider";
import { playHoverSound, playClickSound, playSuccessSound, getSoundMode, setSoundMode, SoundMode } from "@/lib/sound-effects";

export function Header() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const [soundMode, setSoundModeState] = React.useState<SoundMode>("minimal");
  const { settings } = useSettings();
  const { totalItems } = useCart();
  const { currency, setCurrency } = useCurrency();
  
  const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 });

  React.useEffect(() => {
    setMounted(true);
    setSoundModeState(getSoundMode());

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / (typeof window !== 'undefined' ? window.innerWidth : 1) - 0.5) * 20,
        y: (e.clientY / (typeof window !== 'undefined' ? window.innerHeight : 1) - 0.5) * 20,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const cycleSoundMode = () => {
    let nextMode: SoundMode = "minimal";
    if (soundMode === "minimal") nextMode = "retro";
    else if (soundMode === "retro") nextMode = "mechanical";
    else if (soundMode === "mechanical") nextMode = "muted";
    else if (soundMode === "muted") nextMode = "minimal";
    
    setSoundMode(nextMode);
    setSoundModeState(nextMode);
    
    setTimeout(() => {
      if (nextMode !== "muted") {
        playSuccessSound();
      }
    }, 50);
  };

  const [memberName, setMemberName] = React.useState<string | null>(null);

  React.useEffect(() => {
    const match = document.cookie.match(/v6_member_name=([^;]+)/);
    setMemberName(match ? decodeURIComponent(match[1]) : null);
  }, []);

  if (!mounted) return null;

  const navLinks = memberName
    ? [
        { name: "INTEL", href: "/blog", desc: "Collector guides & field notes" },
        { name: "TRACKING", href: "/tracking", desc: "See where your package is" },
        { name: "3D KITS", href: "/kits", desc: "Purchase your garage kits" },
        { name: "OPERATIVES", href: "/members", desc: "Connect with the network" },
        { name: "MY VAULT", href: "/member", desc: `Welcome back, ${memberName}` },
      ]
    : [
        { name: "INTEL", href: "/blog", desc: "Collector guides & field notes" },
        { name: "TRACKING", href: "/tracking", desc: "See where your package is" },
        { name: "3D KITS", href: "/kits", desc: "Purchase your garage kits" },
        { name: "OPERATIVES", href: "/members", desc: "Meet the community" },
        { name: "JOIN US", href: "/join", desc: "Sign up for exclusive access" },
        { name: "LOGIN", href: "/login", desc: "Access your account" },
      ];

  return (
    <header className="fixed top-0 left-0 w-full z-[100] pointer-events-none">
      {/* HUD Telemetry Decoration */}
      <motion.div 
        animate={{ x: mousePos.x, y: mousePos.y }}
        transition={{ type: "spring", damping: 30, stiffness: 200 }}
        className="absolute top-6 left-1/2 -translate-x-1/2 hidden lg:flex items-center gap-12 font-mono text-[7px] tracking-[0.5em] opacity-20 pointer-events-none uppercase"
      >
        <div className="flex items-center gap-2">
          <span className="v6-accent-text">●</span>
          <span>LOGISTICS_LINK_ACTIVE</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="v6-accent-text">●</span>
          <span>LOC: 35.6895° N, 139.6917° E</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="v6-accent-text">●</span>
          <span>EST_SYNC: STABLE</span>
        </div>
      </motion.div>

      {/* 1. Main Navigation Bar */}
      <div className="flex justify-between items-center px-4 py-4 md:px-6 md:py-6 lg:px-12 pointer-events-auto">
        <Link href="/" onClick={() => { playClickSound(); setIsOpen(false); }} onMouseEnter={playHoverSound}>
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col z-[110] cursor-pointer hover:opacity-70 transition-opacity"
          >
            <div className="text-2xl font-black italic tracking-tighter text-foreground leading-none">
              {settings.hero_title} {settings.hero_subtitle}<span className="v6-accent-text">.</span>
            </div>
            <span className="text-[7px] font-black uppercase tracking-[0.4em] v6-accent-text mt-1">
              {settings.hero_subheading}
            </span>
          </motion.div>
        </Link>

        <div className="flex items-center space-x-1 md:space-x-6 text-foreground z-[110]">
          {/* Persistent Vault Link */}
          <Link
            href="/collection"
            onMouseEnter={playHoverSound}
            onClick={() => { playClickSound(); setIsOpen(false); }}
            className="flex items-center gap-2 p-2 md:px-6 md:py-3 min-h-[44px] min-w-[44px] border border-foreground/10 rounded-xl hover:bg-v6-accent hover:text-white hover:border-v6-accent transition-all group relative overflow-hidden cursor-pointer"
          >
             <div className="absolute inset-y-0 left-0 w-1 bg-white -translate-x-full group-hover:translate-x-0 transition-transform" />
             <div className="w-2 h-2 md:w-1 md:h-1 bg-v6-accent rounded-full group-hover:bg-white animate-pulse" />
             <span className="hidden md:block text-[10px] font-black tracking-[0.3em] uppercase">VAULT</span>
          </Link>

          {/* Currency switch — desktop */}
          <div className="hidden md:flex items-center border border-foreground/10 rounded-xl overflow-hidden">
            {(["MYR", "SGD"] as const).map((c) => (
              <button
                key={c}
                onClick={() => { playClickSound(); setCurrency(c); }}
                onMouseEnter={playHoverSound}
                aria-label={`Switch to ${c}`}
                className={`px-3 py-2 text-[9px] font-black tracking-widest transition-all cursor-pointer ${currency === c ? "bg-v6-accent text-white" : "hover:bg-foreground/5 opacity-40 hover:opacity-100"}`}
              >
                {c}
              </button>
            ))}
          </div>

          <button
            onMouseEnter={playHoverSound}
            onClick={() => { playClickSound(); setIsOpen(!isOpen); }}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            className="flex items-center gap-0 md:gap-3 p-2 md:px-6 md:py-3 min-h-[44px] min-w-[44px] border border-foreground/10 rounded-xl hover:bg-foreground/5 transition-all group overflow-hidden relative cursor-pointer"
          >
             <div className="absolute inset-y-0 left-0 w-1 bg-v6-accent -translate-x-full group-hover:translate-x-0 transition-transform" />
             <span className="hidden md:inline text-[10px] font-black tracking-[0.3em] uppercase mr-3">
               {isOpen ? "CLOSE" : "MENU"}
             </span>
             <div className="flex flex-col gap-1">
               <motion.div 
                 animate={isOpen ? { rotate: 45, y: 3.5 } : { rotate: 0, y: 0 }}
                 className="w-4 h-[1.5px] bg-foreground" 
               />
               <motion.div 
                 animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
                 className="w-4 h-[1.5px] bg-foreground" 
               />
               <motion.div 
                 animate={isOpen ? { rotate: -45, y: -3.5 } : { rotate: 0, y: 0 }}
                 className="w-4 h-[1.5px] bg-foreground" 
               />
             </div>
          </button>
          
          {/* Cart icon — always visible */}
          <Link
            href="/checkout"
            onMouseEnter={playHoverSound}
            onClick={playClickSound}
            aria-label={`Cart, ${totalItems} item${totalItems !== 1 ? "s" : ""}`}
            className="p-2 md:p-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-foreground/5 transition-all border border-transparent hover:border-foreground/10 relative flex-shrink-0 cursor-pointer"
          >
            <ShoppingBag size={18} />
            {totalItems > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-v6-accent text-white text-[8px] font-black rounded-full flex items-center justify-center shadow-lg shadow-v6-accent/20">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Theme toggle — all screen sizes */}
          <button
            onMouseEnter={playHoverSound}
            onClick={() => {
              playClickSound();
              const nextTheme = (theme === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "light" : "dark") : (theme === "dark" ? "light" : "dark"));
              setTheme(nextTheme);
            }}
            className="p-2 md:p-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-foreground/5 transition-colors border border-transparent hover:border-foreground/10 flex-shrink-0 cursor-pointer"
            aria-label="Toggle Theme"
          >
            {mounted && (theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)) ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="hidden md:flex items-center space-x-3">
            {/* Sound Mode Toggle */}
            <button
              onMouseEnter={playHoverSound}
              onClick={cycleSoundMode}
              className="hidden md:flex p-3 min-h-[44px] rounded-xl hover:bg-foreground/5 transition-all border border-transparent hover:border-foreground/10 items-center gap-2 group relative cursor-pointer"
              aria-label="Cycle Sound Mode"
              title={`Sound Mode: ${soundMode.toUpperCase()}`}
            >
              {soundMode === "minimal" && <Volume1 size={18} className="text-foreground" />}
              {soundMode === "retro" && <Volume2 size={18} className="text-v6-accent animate-pulse" />}
              {soundMode === "mechanical" && <Volume2 size={18} className="text-yellow-500" />}
              {soundMode === "muted" && <VolumeX size={18} className="opacity-40" />}
              <span className="hidden xl:inline text-[7px] font-black tracking-widest uppercase opacity-45 group-hover:opacity-100 transition-opacity">
                {soundMode}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Full-Screen Tech Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(100% 0 0 0)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 bg-background/95 backdrop-blur-2xl pointer-events-auto flex flex-col items-center justify-start md:justify-center overflow-y-auto p-6 pt-24 pb-32 md:pt-6 md:pb-16 z-[105]"
          >
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-20">
               <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,var(--v6-glow),transparent_70%)]" />
               <div className="absolute inset-0 border-[10vw] border-foreground/[0.02]" />
               <motion.div 
                 animate={{ top: ["-10%", "110%"] }}
                 transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                 className="absolute left-0 w-full h-px bg-v6-accent/30 shadow-[0_0_20px_var(--v6-glow)]"
               />
            </div>

            <nav className="relative z-10 w-full max-w-4xl space-y-5 md:space-y-12">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, x: -50, filter: "blur(10px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  transition={{ 
                    duration: 0.8, 
                    delay: 0.15 + i * 0.1,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  className="group relative"
                >
                  <Link 
                    href={link.href} 
                    onMouseEnter={playHoverSound}
                    onClick={() => { playClickSound(); setIsOpen(false); }}
                    className="flex flex-col md:flex-row md:items-end gap-2 md:gap-8 hover:text-[var(--v6-accent)] transition-colors relative"
                  >
                    <span className="text-[10px] font-black v6-accent-text opacity-50 font-mono tracking-widest">
                      0{i + 1}
                    </span>
                    <h2 className="text-4xl md:text-8xl font-black italic uppercase leading-none tracking-tighter group-hover:translate-x-6 transition-transform duration-700 flex items-center gap-4">
                      {link.name}
                      {link.name === "3D KITS" && (
                        <span className="text-[10px] md:text-sm font-black bg-orange-500 text-white px-3 py-1 rounded-full not-italic tracking-widest align-middle">
                          COMING SOON
                        </span>
                      )}
                    </h2>
                    <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.3em] opacity-30 mb-2 md:mb-4 group-hover:opacity-60 transition-opacity">
                      // {link.desc}
                    </p>
                  </Link>
                </motion.div>
              ))}

              {/* Currency switch — mobile */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.15 + navLinks.length * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden pt-4 border-t border-foreground/10"
              >
                <p className="text-[8px] font-black opacity-30 tracking-[0.5em] uppercase mb-3">Display Currency</p>
                <div className="flex items-center border border-foreground/20 rounded-xl overflow-hidden w-fit">
                  {(["MYR", "SGD"] as const).map((c) => (
                    <button
                      key={c}
                      onClick={() => { playClickSound(); setCurrency(c); }}
                      style={{ WebkitTapHighlightColor: "transparent" }}
                      className={`px-8 py-3 min-h-[48px] text-[11px] font-black tracking-widest transition-all touch-manipulation select-none cursor-pointer ${currency === c ? "bg-v6-accent text-white" : "opacity-40 active:opacity-100 active:bg-foreground/10"}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </motion.div>
            </nav>

            <div className="hidden md:flex absolute bottom-12 left-12 right-12 flex-row justify-between items-end z-10">
               <div className="space-y-2">
                 <p className="text-[8px] font-black opacity-30 tracking-[0.5em] uppercase">SYSTEM PROTOCOL</p>
                 <p className="text-[10px] font-black uppercase tracking-[0.2em] v6-accent-text">V6-AUTH-ACTIVE</p>
               </div>
               <div className="flex gap-12 text-[10px] font-black tracking-[0.3em] opacity-40">
                  <a href="#" className="hover:opacity-100 italic">INSTAGRAM</a>
                  <a href="#" className="hover:opacity-100 italic">TWITTER</a>
                  <a href="#" className="hover:opacity-100 italic">DISCORD</a>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
