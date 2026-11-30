import { useCms } from '../context/CmsContext';
import { usePageSeo } from '../hooks/usePageSeo';
import { HeroSection } from '../components/HeroSection';
import { ClientLogos } from '../components/ClientLogos';
import { GlobalReachSection } from '../components/GlobalReachSection';
import { ServicesSection } from '../components/ServicesSection';
import { PortfolioSection } from '../components/PortfolioSection';
import { PricingSection } from '../components/PricingSection';
import { ProcessSection } from '../components/ProcessSection';
import { WhyChooseUsSection } from '../components/WhyChooseUsSection';
import { FounderSection } from '../components/FounderSection';
import { Testimonials } from '../components/Testimonials';
import { FAQ } from '../components/FAQ';
import { ContactSection } from '../components/ContactSection';

interface HomePageProps {
  onSelectPlanService: (service: string) => void;
  selectedServiceForContact: string;
}

export function HomePage({
  onSelectPlanService,
  selectedServiceForContact,
}: HomePageProps) {
  const { data } = useCms();

  usePageSeo({
    title: data.settings.seoTitle,
    description: data.settings.seoDescription,
    canonical: data.settings.seoCanonical || undefined,
  });

  const heroVideoUrl =
    data.settings.heroVideoUrl || 'https://brandyfy.in/storage/2026/08/brandyfyhero.mp4';

  return (
    <>
      <HeroSection heroVideoUrl={heroVideoUrl} />
      <ClientLogos />
      <GlobalReachSection />
      <ServicesSection />
      <PortfolioSection />
      <PricingSection
        onChoosePlan={(category) => {
          onSelectPlanService(category);
          const contactEl = document.getElementById('contact');
          if (contactEl) contactEl.scrollIntoView({ behavior: 'smooth' });
        }}
      />
      <ProcessSection />
      <WhyChooseUsSection />
      <FounderSection />
      <Testimonials />
      <FAQ />
      <ContactSection initialService={selectedServiceForContact} />
    </>
  );
}
