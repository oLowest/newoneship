import Link from 'next/link'
import { t, type Locale } from '@/lib/i18n'
import { Button } from '@/components/ui/Button'
import { ArrowRight } from 'lucide-react'

interface CTASectionProps {
  locale: Locale
}

export function CTASection({ locale }: CTASectionProps) {
  return (
    <section className="py-20 bg-gradient-to-r from-brand-orange to-brand-orange-dark">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 animate-fade-in">
          {t(locale, 'cta.title')}
        </h2>

        <p className="text-xl text-white/90 mb-8 animate-fade-in-delay">
          {t(locale, 'cta.subtitle')}
        </p>

        <div className="animate-fade-in-delay-2">
          <Link href={`/${locale}/contact`}>
            <Button
              variant="secondary"
              size="lg"
              className="group"
            >
              {t(locale, 'cta.button')}
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
