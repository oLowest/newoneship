import { t, type Locale } from '@/lib/i18n'
import { Package, Users, Warehouse, Globe, Truck, UserCheck } from 'lucide-react'

const stats = [
  { key: 'dailyOrders', value: 50000, suffix: '+', icon: Package },
  { key: 'clients', value: 3000, suffix: '+', icon: Users },
  { key: 'warehouse', value: 20000, suffix: '㎡', icon: Warehouse },
  { key: 'shipped', value: 30, suffix: 'M+', icon: Truck },
  { key: 'countries', value: 200, suffix: '+', icon: Globe },
  { key: 'team', value: 300, suffix: '+', icon: UserCheck },
]

interface StatsCounterProps {
  locale: Locale
}

export function StatsCounter({ locale }: StatsCounterProps) {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div key={stat.key} className="text-center animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-brand-orange/10 text-brand-orange mb-4">
                  <Icon className="w-7 h-7" />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-navy mb-2">
                  {stat.value.toLocaleString()}{stat.suffix}
                </div>
                <div className="text-gray-600">{t(locale, `stats.${stat.key}`)}</div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
