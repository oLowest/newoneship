import { locales, type Locale } from '@/lib/i18n'
import { ShippingCalculator } from '@/components/shipping/ShippingCalculator'

interface ShippingPageProps {
  params: Promise<{ locale: Locale }>
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function ShippingPage({ params }: ShippingPageProps) {
  const { locale } = await params

  return <ShippingCalculator locale={locale} />
}
