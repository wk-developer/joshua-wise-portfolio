import { HeroSection } from "@/components/hero-section"
import { MerchandiseSection } from "@/components/merchandise-section"
import { ProjectsSection } from "@/components/projects-section"
import { AboutSection } from "@/components/about-section"
import { FeaturesSection } from "@/components/features-section"
import { CommunitySection } from "@/components/community-section"
import { ContactSection } from "@/components/contact-section"
import { Navigation } from "@/components/navigation"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <HeroSection />
      <MerchandiseSection />
      <ProjectsSection />
      <AboutSection />
      <FeaturesSection />
      <CommunitySection />
      <ContactSection />
    </main>
  )
}
