import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Play } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { ResilientImage } from './ResilientImage';
import type { PortfolioProjectDTO } from '../types/cms';

const CATEGORIES = [
  'All',
  'Website Design',
  'Branding',
  'Social Media',
  'Digital Marketing',
  'Creative Campaigns',
  'App Development',
];

interface PortfolioCardProps {
  project: PortfolioProjectDTO;
  index: number;
  onOpen: (slug: string) => void;
}

function PortfolioPreviewCard({ project, index, onOpen }: PortfolioCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [previewActive, setPreviewActive] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const hasVideo = Boolean(project.videoUrl) && !videoFailed;

  const startPreview = () => {
    setPreviewActive(true);
    if (!hasVideo || !videoRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    videoRef.current.play().catch(() => {});
  };

  const stopPreview = () => {
    setPreviewActive(false);
    if (!videoRef.current) return;
    videoRef.current.pause();
    videoRef.current.currentTime = 0;
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col"
    >
      <button
        type="button"
        onClick={() => onOpen(project.slug)}
        onMouseEnter={startPreview}
        onMouseLeave={stopPreview}
        onFocus={startPreview}
        onBlur={stopPreview}
        className="text-left cursor-pointer focus-visible:outline-none"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#121212] border border-white/10 group-hover:border-[#A5FF00]/55 transition-colors duration-200">
          {/* Base crisp bespoke still */}
          <ResilientImage
            src={project.imageUrl}
            alt={project.title}
            fallbackTitle={project.title}
            fallbackSubtitle={project.clientName}
            className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
              previewActive ? 'scale-[1.04]' : 'scale-100'
            }`}
          />

          {/* Hover / Focus looping H.264 MP4 preview */}
          {hasVideo && (
            <video
              ref={videoRef}
              src={project.videoUrl}
              poster={project.imageUrl}
              muted
              loop
              playsInline
              preload="metadata"
              onError={() => setVideoFailed(true)}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-out ${
                previewActive ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          {/* Subtle measured bottom contrast scrim + hover playback affordance */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#080808]/80 via-[#080808]/25 to-transparent"
            aria-hidden="true"
          />

          {hasVideo && (
            <div
              className={`pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.12em] transition-opacity duration-200 ${
                previewActive ? 'opacity-100 text-[#A5FF00]' : 'opacity-70 text-white/80'
              }`}
              aria-hidden="true"
            >
              <Play
                className={`w-3 h-3 ${previewActive ? 'fill-[#A5FF00]' : 'fill-white/70'}`}
              />
              <span>{previewActive ? 'Previewing' : 'Reel'}</span>
            </div>
          )}
        </div>

        {/* Unboxed metadata row */}
        <div className="mt-5 flex items-center justify-between gap-4 text-xs text-[#A0A0A0]">
          <span>
            {project.clientName} · {project.category}
          </span>
          <span className="font-mono tabular-nums">{project.year}</span>
        </div>

        <div className="mt-2 flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-white group-hover:text-[#A5FF00] transition-colors">
            {project.title}
          </h3>
          <ArrowUpRight className="w-5 h-5 text-[#A0A0A0] group-hover:text-[#A5FF00] shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>

        <p className="mt-2.5 text-sm text-[#A0A0A0] leading-[1.65]">
          {project.shortDescription}
        </p>

        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.08em] uppercase text-[#A5FF00]">
          <span>View Project</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </button>
    </motion.article>
  );
}

interface PortfolioSectionProps {
  compactHeader?: boolean;
}

export function PortfolioSection({ compactHeader = false }: PortfolioSectionProps) {
  const { data } = useCms();
  const { navigate } = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered =
    selectedCategory === 'All'
      ? data.projects
      : data.projects.filter((p) => p.category === selectedCategory);

  return (
    <section id="work" className="py-24 sm:py-32 bg-[#080808] border-b border-white/10">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          {!compactHeader ? (
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-4">
                Selected Work
              </p>
              <h2
                className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Digital flagships, identities, and campaigns crafted with precision.
              </h2>
            </div>
          ) : (
            <div />
          )}

          <div
            role="tablist"
            aria-label="Filter portfolio by category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#111111] border border-white/10"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#A5FF00] text-[#111111]'
                      : 'text-[#A0A0A0] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#101010] p-12 text-center">
            <p className="font-display text-lg font-semibold text-white">
              No projects published under {selectedCategory} yet.
            </p>
            <p className="mt-2 text-sm text-[#A0A0A0]">
              Add new case studies in this category anytime through the Admin Panel.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="mt-5 px-5 py-2.5 rounded-full bg-white text-[#111111] text-xs font-bold cursor-pointer"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {filtered.map((project, idx) => (
              <PortfolioPreviewCard
                key={project.id}
                project={project}
                index={idx}
                onOpen={(slug) => navigate(`/work/${slug}`)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
