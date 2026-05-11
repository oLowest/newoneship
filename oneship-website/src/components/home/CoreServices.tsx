import { t, type Locale } from '@/lib/i18n'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Card } from '@/components/ui/Card'
import { ShoppingCart, Warehouse, Package, Palette, Globe, Code } from 'lucide-react'

const services = [
  { key: 'sourcing', icon: ShoppingCart },
  { key: 'warehouse', icon: Warehouse },
  { key: 'dropshipping', icon: Package },
  { key: 'branding', icon: Palette },
  { key: 'shipping', icon: Globe },
  { key: 'api', icon: Code },
]

interface CoreServicesProps {
  locale: Locale
}

export function CoreServices({ locale }: CoreServicesProps) {
  return (
    <section id="services" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t(locale, 'services.title')} subtitle={t(locale, 'services.subtitle')} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon
            return (
              <div
                key={service.key}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <Card className="h-full">
                  <div className="w-14 h-14 rounded-xl bg-brand-orange/10 flex items-center justify-center mb-4">
                    <Icon className="w-7 h-7 text-brand-orange" />
                  </div>
                  <h3 className="text-xl font-semibold text-navy mb-3">
                    {t(locale, `services.${service.key}.title`)}
                  </h3>
                  <p className="text-gray-600">
                    {t(locale, `services.${service.key}.desc`)}
                  </p>
                </Card>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
