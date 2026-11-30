import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { BrandMark } from './BrandMark';

export function Footer() {
  const { data } = useCms();
  const { navigate } = useRouter();
  const { settings } = data;
  const cleanWhatsapp = (settings.whatsappNumber || '').replace(/[^0-9]/g, '');

  return (
    <footer className="bg-[#080808] border-t border-white/10 pt-20 pb-12">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-16 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="cursor-pointer text-left"
            >
              <BrandMark
                brandName={settings.brandName}
                logoImageUrl={settings.logoImageUrl}
              />
            </button>
            <p className="mt-5 text-sm text-[#A0A0A0] leading-[1.7] max-w-sm">
              Creative intelligence in every pixel. SALAR TECH MEDIA designs and engineers modern websites, brand identities, mobile applications, and digital growth campaigns.
            </p>

            {settings.socialLinks.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-4">
                {settings.socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#A0A0A0] hover:text-[#A5FF00] transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-white mb-4">
              Navigation
            </p>
            <ul className="space-y-2.5 text-sm text-[#A0A0A0]">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Work', to: '/work' },
                { label: 'Pricing', to: '/pricing' },
                { label: 'Assets', to: '/assets' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <li key={item.to}>
                  <button
                    type="button"
                    onClick={() => navigate(item.to)}
                    className="hover:text-[#A5FF00] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Links */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-white mb-4">
              Services
            </p>
            <ul className="space-y-2.5 text-sm text-[#A0A0A0]">
              {data.services.map((service) => (
                <li key={service.slug}>
                  <button
                    type="button"
                    onClick={() => navigate(`/services/${service.slug}`)}
                    className="hover:text-[#A5FF00] transition-colors text-left cursor-pointer"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Portfolio & Contact */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-white mb-4">
              Selected Work &amp; Contact
            </p>
            <ul className="space-y-2.5 text-sm text-[#A0A0A0] mb-6">
              {data.projects.slice(0, 4).map((project) => (
                <li key={project.slug}>
                  <button
                    type="button"
                    onClick={() => navigate(`/work/${project.slug}`)}
                    className="hover:text-[#A5FF00] transition-colors text-left cursor-pointer"
                  >
                    {project.title}
                  </button>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-white/10 space-y-1.5 text-sm text-[#A0A0A0]">
              <p>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-white hover:text-[#A5FF00] transition-colors"
                >
                  {settings.contactEmail}
                </a>
              </p>
              {cleanWhatsapp.length >= 8 && (
                <p className="font-mono text-xs tabular-nums">
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    className="hover:text-[#A5FF00] transition-colors"
                  >
                    WhatsApp: {settings.whatsappNumber}
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#A0A0A0]">
          <p>&copy; {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('/privacy-policy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('/terms-and-conditions')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
