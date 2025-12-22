import { HeroWithImage } from "@/components/sections/hero/HeroWithImage"
import { FeaturedServices } from "@/components/sections/services/FeaturedServices"
import { AboutSection } from "@/components/sections/about/AboutSection"
import { FeaturesSection } from "@/components/sections/features/FeaturesSection"
import { CTASection } from "@/components/sections/cta/CTASection"
import { LocationSection } from "@/components/sections/location/LocationSection"
import { FaqSection } from "@/components/sections/faq/FaqSection"
import { ChristmasReindeer } from "@/components/decorations/ChristmasReindeer"
import { businessInfo } from "@/lib/data/business-info"

export default function Home() {
  return (
    <>
      <ChristmasReindeer />
      <HeroWithImage
        subtitle="Dr. Kamilah Jordaan"
        title="Sports & Family Chiropractic Care"
        backgroundImage="https://images.unsplash.com/photo-1512389142860-9c449e58a543?q=80&w=2069&auto=format&fit=crop"
        backgroundImageAlt="Christmas festive decorations and warm holiday atmosphere"
        ctaText="Book Your Appointment"
        ctaUrl={businessInfo.bookingUrl}
      />
      <FeaturedServices />
      <AboutSection />
      <FeaturesSection />
      <CTASection />
      <LocationSection />
      <FaqSection />
    </>
  )
}
