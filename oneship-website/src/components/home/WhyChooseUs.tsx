import { t, type Locale } from '@/lib/i18n'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Users, Eye, CheckCircle, Palette, Zap, Headphones } from 'lucide-react'

const reasons = [
  { key: 'team', icon: Users },
  { key: 'privacy', icon: Eye },
  { key: 'reliable', icon: CheckCircle },
  { key: 'branding', icon: Palette },
  { key: 'fast', icon: Zap },
  { key: 'support', icon: Headphones },
]

interface WhyChooseUsProps {
  locale: Locale
}

export function WhyChooseUs({ locale }: WhyChooseUsProps) {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t(locale, 'whyUs.title')} subtitle={t(locale, 'whyUs.subtitle')} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {reasons.map((reason, index) => {
            const Icon = reason.icon
            return (
              <div
                key={reason.key}
                className="flex items-start space-x-4 p-6 rounded-xl hover:bg-gray-50 transition-colors animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-brand-orange/10 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-brand-orange" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-navy mb-1">
                    {t(locale, `whyUs.${reason.key}.title`)}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {t(locale, `whyUs.${reason.key}.desc`)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
