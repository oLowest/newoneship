import { locales, t, type Locale } from '@/lib/i18n'
import { HeroSection } from '@/components/home/HeroSection'
import { PlatformLogos } from '@/components/home/PlatformLogos'
import { StatsCounter } from '@/components/home/StatsCounter'
import { ServiceProcess } from '@/components/home/ServiceProcess'
import { CoreServices } from '@/components/home/CoreServices'
import { TargetCustomers } from '@/components/home/TargetCustomers'
import { WhyChooseUs } from '@/components/home/WhyChooseUs'
import { Testimonials } from '@/components/home/Testimonials'
import { CTASection } from '@/components/home/CTASection'

interface HomePageProps {
  params: Promise<{ locale: Locale }>
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params
  
  return (
    <>
      <HeroSection locale={locale} />
      <PlatformLogos locale={locale} />
      <StatsCounter locale={locale} />
      <ServiceProcess locale={locale} />
      <CoreServices locale={locale} />
      <TargetCustomers locale={locale} />
      <WhyChooseUs locale={locale} />
      <Testimonials locale={locale} />
      <CTASection locale={locale} />
    </>
  )
}
