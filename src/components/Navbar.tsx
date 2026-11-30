import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Menu, X, ArrowUpRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { BrandMark } from './BrandMark';

export function Navbar() {
  const { data } = useCms();
  const { path, navigate } = useRouter();
  const [openDropdown, setOpenDropdown] = useState<'services' | 'assets' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;
      setScrolled(y > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const go = (to: string) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    navigate(to);
  };

  const isActive = (target: string) => {
    if (target === '/') return path === '/';
    return path === target || path.startsWith(`${target}/`);
  };

  return (
    <div
      ref={navRef}
      className={`fixed top-0 inset-x-0 z-50 pt-3 sm:pt-4 pb-2 px-4 sm:px-6 pointer-events-none transition-colors duration-300 ${
        scrolled
          ? 'bg-gradient-to-b from-[#080808]/90 via-[#080808]/45 to-transparent'
          : 'bg-gradient-to-b from-[#080808]/45 to-transparent'
      }`}
    >
      <header
        className={`pointer-events-auto mx-auto max-w-[1200px] h-[64px] sm:h-[72px] px-4 sm:px-6 lg:px-7 rounded-full backdrop-blur-2xl border flex items-center justify-between gap-4 lg:gap-6 transition-all duration-300 ease-out ${
          scrolled
            ? 'bg-[#121212]/92 border-white/18 shadow-[0_20px_54px_rgba(0,0,0,0.88),0_0_0_1px_rgba(255,255,255,0.05),inset_0_1px_0_rgba(255,255,255,0.14)]'
            : 'bg-[#151515]/80 border-white/15 shadow-[0_18px_48px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.12)]'
        }`}
      >
        {/* Left: SALAR TECH MEDIA Logo */}
        <button
          type="button"
          onClick={() => go('/')}
          className="cursor-pointer text-left shrink-0 focus-visible:outline-none"
          aria-label="Go to SALAR TECH MEDIA homepage"
        >
          <BrandMark
            brandName={data.settings.brandName}
            logoImageUrl={data.settings.logoImageUrl}
          />
        </button>

        {/* Centre: Navigation Links with Services & Assets Dropdowns */}
        <nav
          aria-label="Primary Navigation"
          className="hidden min-[860px]:flex items-center gap-4 lg:gap-7"
        >
          <button
            type="button"
            onClick={() => go('/')}
            className={`text-[13px] lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isActive('/') ? 'text-[#A5FF00]' : 'text-white/80 hover:text-white'
            }`}
          >
            Home
          </button>

          {/* Services Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('services')}
            onMouseLeave={() => setOpenDropdown((cur) => (cur === 'services' ? null : cur))}
          >
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((cur) => (cur === 'services' ? null : 'services'))
              }
              aria-expanded={openDropdown === 'services'}
              className={`inline-flex items-center gap-1.5 text-[13px] lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 ${
                isActive('/services') ? 'text-[#A5FF00]' : 'text-white/80 hover:text-white'
              }`}
            >
              <span>Services</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'services' ? 'rotate-180 text-[#A5FF00]' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {openDropdown === 'services' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[340px]"
                >
                  <div className="rounded-2xl bg-[#111111]/98 backdrop-blur-xl border border-white/10 p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
                    <div className="space-y-0.5">
                      {data.services.map((service) => (
                        <button
                          key={service.slug}
                          type="button"
                          onClick={() => go(`/services/${service.slug}`)}
                          className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-white/[0.06] transition-colors flex items-center justify-between gap-3 group cursor-pointer"
                        >
                          <div>
                            <span className="font-mono text-[11px] text-[#A5FF00] mr-2 tabular-nums">
                              {service.numberLabel}
                            </span>
                            <span className="text-sm font-medium text-white group-hover:text-[#A5FF00] transition-colors">
                              {service.title}
                            </span>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#A0A0A0] group-hover:text-[#A5FF00] shrink-0" />
                        </button>
                      ))}
                    </div>
                    <div className="mt-2 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => go('/services')}
                        className="w-full px-3.5 py-2 text-xs font-semibold text-[#A5FF00] hover:bg-white/[0.04] rounded-lg flex items-center justify-between cursor-pointer"
                      >
                        <span>Explore All Services</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => go('/work')}
            className={`text-[13px] lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isActive('/work') ? 'text-[#A5FF00]' : 'text-white/80 hover:text-white'
            }`}
          >
            Work
          </button>

          <button
            type="button"
            onClick={() => go('/pricing')}
            className={`text-[13px] lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isActive('/pricing') ? 'text-[#A5FF00]' : 'text-white/80 hover:text-white'
            }`}
          >
            Pricing
          </button>

          <button
            type="button"
            onClick={() => go('/about')}
            className={`text-[13px] lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isActive('/about') ? 'text-[#A5FF00]' : 'text-white/80 hover:text-white'
            }`}
          >
            About
          </button>

          {/* Assets Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('assets')}
            onMouseLeave={() => setOpenDropdown((cur) => (cur === 'assets' ? null : cur))}
          >
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((cur) => (cur === 'assets' ? null : 'assets'))
              }
              aria-expanded={openDropdown === 'assets'}
              className={`inline-flex items-center gap-1.5 text-[13px] lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 ${
                isActive('/assets') ? 'text-[#A5FF00]' : 'text-white/80 hover:text-white'
              }`}
            >
              <span>Assets</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'assets' ? 'rotate-180 text-[#A5FF00]' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {openDropdown === 'assets' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[260px]"
                >
                  <div className="rounded-2xl bg-[#111111]/98 backdrop-blur-xl border border-white/10 p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.75)] space-y-0.5">
                    {[
                      { label: 'Brand Guidelines & Kits', to: '/assets' },
                      { label: 'UI Design Lookbooks', to: '/assets' },
                      { label: 'Press & Studio Media', to: '/assets' },
                      { label: 'Contact Studio', to: '/contact' },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => go(item.to)}
                        className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-white hover:text-[#A5FF00] hover:bg-white/[0.06] transition-colors flex items-center justify-between cursor-pointer"
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#A0A0A0]" />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right: White Pill START A PROJECT Button + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => go('/contact')}
            className="hidden sm:inline-flex items-center justify-center px-5 lg:px-6 py-2.5 lg:py-3 rounded-full bg-white text-[#111111] hover:bg-[#A5FF00] text-[11px] lg:text-xs font-extrabold tracking-[0.06em] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            START A PROJECT
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="min-[860px]:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Animated Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto min-[860px]:hidden max-w-[1200px] mx-auto mt-3 rounded-3xl bg-[#0F0F0F]/95 backdrop-blur-xl border border-white/10 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {[
                { label: 'Home', to: '/' },
                { label: 'Services', to: '/services' },
                { label: 'Work', to: '/work' },
                { label: 'Pricing', to: '/pricing' },
                { label: 'About', to: '/about' },
                { label: 'Assets', to: '/assets' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => go(item.to)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl text-base font-semibold transition-colors flex items-center justify-between cursor-pointer ${
                    isActive(item.to)
                      ? 'bg-[#A5FF00]/10 text-[#A5FF00]'
                      : 'text-white hover:bg-white/5'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-4 h-4 opacity-60" />
                </button>
              ))}

              <div className="pt-3 mt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => go('/contact')}
                  className="w-full py-3.5 px-6 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-extrabold tracking-[0.06em] text-center cursor-pointer"
                >
                  START A PROJECT
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
