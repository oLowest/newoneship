import { t, type Locale } from '@/lib/i18n'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Send, Search, CheckCircle, Package, Truck, Smile } from 'lucide-react'

const steps = [
  { key: 'step1', icon: Send },
  { key: 'step2', icon: Search },
  { key: 'step3', icon: CheckCircle },
  { key: 'step4', icon: Package },
  { key: 'step5', icon: Truck },
  { key: 'step6', icon: Smile },
]

interface ServiceProcessProps {
  locale: Locale
}

export function ServiceProcess({ locale }: ServiceProcessProps) {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t(locale, 'process.title')} subtitle={t(locale, 'process.subtitle')} />

        <div className="relative">
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-brand-orange/20 -translate-y-1/2" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <div
                  key={step.key}
                  className="relative text-center animate-fade-in"
                  style={{ animationDelay: `${index * 0.15}s` }}
                >
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-brand-orange text-white flex items-center justify-center text-sm font-bold z-10">
                    {index + 1}
                  </div>

                  <div className="relative z-20 inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-lg text-navy mb-4 mt-4">
                    <Icon className="w-8 h-8" />
                  </div>

                  <h3 className="text-lg font-semibold text-navy mb-2">
                    {t(locale, `process.${step.key}.title`)}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {t(locale, `process.${step.key}.desc`)}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
