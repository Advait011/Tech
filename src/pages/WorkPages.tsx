import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { usePageSeo } from '../hooks/usePageSeo';
import { PortfolioSection } from '../components/PortfolioSection';
import { ResilientImage } from '../components/ResilientImage';

export function WorkIndexPage() {
  usePageSeo({
    title: 'Work & Portfolio — SALAR TECH MEDIA',
    description:
      'Selected digital products, brand identities, mobile apps, and creative campaigns by SALAR TECH MEDIA.',
  });

  return (
    <div className="bg-[#080808] pt-36 sm:pt-44">
      <section className="pb-10">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-5">
            Portfolio
          </p>
          <h1
            className="font-display font-bold tracking-[-0.035em] text-white leading-[1.05] max-w-4xl"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', textWrap: 'balance' }}
          >
            Selected work crafted across digital disciplines.
          </h1>
          <p className="mt-6 text-base sm:text-xl text-[#A0A0A0] leading-[1.65] max-w-2xl">
            Filter by category or open any showcase below to explore the strategic challenge, creative direction, and deliverables.
          </p>
        </div>
      </section>
      <PortfolioSection compactHeader />
    </div>
  );
}

interface ProjectDetailPageProps {
  slug: string;
  onInquireCategory: (category: string) => void;
}

export function ProjectDetailPage({ slug, onInquireCategory }: ProjectDetailPageProps) {
  const { data } = useCms();
  const { navigate } = useRouter();
  const project = data.projects.find((p) => p.slug === slug);

  usePageSeo({
    title: project ? `${project.title} — SALAR TECH MEDIA` : 'Project — SALAR TECH MEDIA',
    description: project?.shortDescription || 'Portfolio showcase by SALAR TECH MEDIA.',
  });

  if (!project) {
    return (
      <div className="min-h-screen bg-[#080808] pt-44 pb-24 px-6 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Project not found</h1>
        <button
          type="button"
          onClick={() => navigate('/work')}
          className="mt-6 px-6 py-3 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-bold cursor-pointer"
        >
          Back to Portfolio
        </button>
      </div>
    );
  }

  const nextProjects = data.projects.filter((p) => p.slug !== project.slug).slice(0, 2);

  return (
    <div className="bg-[#080808] pt-36 sm:pt-44 pb-24">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <button
          type="button"
          onClick={() => navigate('/work')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#A0A0A0] hover:text-[#A5FF00] mb-8 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Work</span>
        </button>

        <div className="max-w-4xl">
          <p className="text-xs font-mono text-[#A5FF00] mb-4">
            {project.clientName} · {project.category} · {project.year}
          </p>
          <h1
            className="font-display font-bold tracking-[-0.035em] text-white leading-[1.06]"
            style={{ fontSize: 'clamp(2.25rem, 5.5vw, 4.5rem)', textWrap: 'balance' }}
          >
            {project.title}
          </h1>
          <p className="mt-6 text-base sm:text-xl text-[#A0A0A0] leading-[1.65]">
            {project.fullDescription}
          </p>
        </div>

        {/* Hero Project Media */}
        <div className="mt-12 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
          {project.videoUrl ? (
            <video
              key={project.videoUrl}
              src={project.videoUrl}
              poster={project.imageUrl}
              autoPlay
              muted
              loop
              controls
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <ResilientImage
              src={project.imageUrl}
              alt={project.title}
              fallbackTitle={project.title}
              fallbackSubtitle={project.clientName}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* Challenge & Solution */}
        <div className="py-16 border-b border-white/10 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-6">
            <div>
              <p className="text-xs text-[#A0A0A0] uppercase tracking-[0.1em]">Client</p>
              <p className="mt-1.5 font-display text-base font-bold text-white">
                {project.clientName}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A0A0A0] uppercase tracking-[0.1em]">Discipline</p>
              <p className="mt-1.5 font-display text-base font-bold text-white">
                {project.category}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A0A0A0] uppercase tracking-[0.1em]">Deliverables</p>
              <p className="mt-1.5 text-sm text-white/90 leading-relaxed">
                {project.deliverables.join(' · ')}
              </p>
            </div>
          </div>

          <div className="md:col-span-8 space-y-10">
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-3">The Challenge</h2>
              <p className="text-base text-[#A0A0A0] leading-[1.7]">{project.challenge}</p>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-3">The Solution</h2>
              <p className="text-base text-[#A0A0A0] leading-[1.7]">{project.solution}</p>
            </div>

            <div className="pt-4">
              <button
                type="button"
                onClick={() => {
                  onInquireCategory(project.category);
                  navigate('/contact');
                }}
                className="inline-flex items-center justify-center gap-2 min-w-[250px] h-[54px] px-8 rounded-full bg-[#A5FF00] text-[#111111] font-display text-xs font-extrabold tracking-[0.06em] shadow-[0_0_30px_rgba(165,255,0,0.34)] hover:scale-[1.02] transition-all cursor-pointer"
              >
                <span>START A SIMILAR PROJECT</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* More Projects */}
        {nextProjects.length > 0 && (
          <div className="pt-16">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A0A0A0] mb-8">
              More Selected Work
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {nextProjects.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => navigate(`/work/${item.slug}`)}
                  className="text-left group cursor-pointer"
                >
                  <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 bg-[#111111]">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#A0A0A0]">
                        {item.clientName} · {item.category}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-bold text-white group-hover:text-[#A5FF00] transition-colors">
                        {item.title}
                      </h3>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-[#A0A0A0] group-hover:text-[#A5FF00]" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
