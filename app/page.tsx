import { HeroSection } from "@/components/hero-section"
import { WorkWithMeSection } from "@/components/work-with-me-section"
import { ServicesStoreSection } from "@/components/services-store-section"
import { MerchandiseSection } from "@/components/merchandise-section"
import { ProjectsSection } from "@/components/projects-section"
import { AboutSection } from "@/components/about-section"
import { FeaturesSection } from "@/components/features-section"
import { CommunitySection } from "@/components/community-section"
import { ContactSection } from "@/components/contact-section"
import { Navigation } from "@/components/navigation"
import { getAllMerchandise } from "@/lib/merchandise"
import { getSiteContentServer } from "@/lib/site-content-server"

// Revalidate the page every 60 seconds (also busted instantly when saving in /admin)
export const revalidate = 60

export default async function Home() {
  const [initialProducts, siteContent] = await Promise.all([
    getAllMerchandise(),
    getSiteContentServer(),
  ])

  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <HeroSection initialHero={siteContent.hero} />
      <WorkWithMeSection />
      <ServicesStoreSection
        initialServices={siteContent.services}
        initialDigitalProducts={siteContent.digitalProducts}
        calendlyUrl={siteContent.settings.calendlyUrl}
      />
      <MerchandiseSection initialItems={initialProducts} />
      <ProjectsSection
        initialProjects={siteContent.projects}
        calendlyUrl={siteContent.settings.calendlyUrl}
      />
      <AboutSection />
      <FeaturesSection />
      <CommunitySection />
      <ContactSection />
    </main>
  )
}
