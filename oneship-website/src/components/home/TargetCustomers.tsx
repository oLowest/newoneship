import { t, type Locale } from '@/lib/i18n'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Rocket, Briefcase, Star, Building2 } from 'lucide-react'

const customers = [
  { key: 'entrepreneur', icon: Rocket },
  { key: 'professional', icon: Briefcase },
  { key: 'influencer', icon: Star },
  { key: 'brand', icon: Building2 },
]

interface TargetCustomersProps {
  locale: Locale
}

export function TargetCustomers({ locale }: TargetCustomersProps) {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t(locale, 'customers.title')} subtitle={t(locale, 'customers.subtitle')} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {customers.map((customer, index) => {
            const Icon = customer.icon
            return (
              <div
                key={customer.key}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-14 h-14 rounded-xl bg-navy/10 flex items-center justify-center mb-4">
                  <Icon className="w-7 h-7 text-navy" />
                </div>
                <h3 className="text-lg font-semibold text-navy mb-2">
                  {t(locale, `customers.${customer.key}.title`)}
                </h3>
                <p className="text-gray-600 text-sm">
                  {t(locale, `customers.${customer.key}.desc`)}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
