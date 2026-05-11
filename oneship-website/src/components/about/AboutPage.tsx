import { locales, t, type Locale } from '@/lib/i18n'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Target, Shield, Eye } from 'lucide-react'

const values = [
  { key: 'quality', icon: Shield },
  { key: 'efficiency', icon: Target },
  { key: 'transparency', icon: Eye },
]

const timeline = [
  { year: '2018' },
  { year: '2019' },
  { year: '2020' },
  { year: '2021' },
  { year: '2022' },
  { year: '2023' },
  { year: '2024' },
]

interface AboutPageProps {
  params: Promise<{ locale: Locale }>
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params

  return (
    <>
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 bg-gradient-to-br from-navy via-navy-light to-navy">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 animate-fade-in">
            {t(locale, 'about.heroTitle')}
          </h1>
          <p className="text-xl text-white/80 animate-fade-in-delay">
            {t(locale, 'about.heroSubtitle')}
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading title={t(locale, 'about.story.title')} />
          <div className="prose prose-lg max-w-none text-gray-600 animate-fade-in">
            <p className="mb-6">{t(locale, 'about.story.p1')}</p>
            <p>{t(locale, 'about.story.p2')}</p>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading title={t(locale, 'about.values.title')} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon
              return (
                <div
                  key={value.key}
                  className="bg-white rounded-2xl p-8 shadow-lg text-center animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="w-16 h-16 rounded-full bg-brand-orange/10 flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-brand-orange" />
                  </div>
                  <h3 className="text-xl font-semibold text-navy mb-2">
                    {t(locale, `about.values.${value.key}.title`)}
                  </h3>
                  <p className="text-gray-600">
                    {t(locale, `about.values.${value.key}.desc`)}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading title={t(locale, 'about.timeline.title')} />
          <div className="relative">
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-brand-orange/20 -translate-x-1/2" />
            
            <div className="space-y-12">
              {timeline.map((item, index) => (
                <div
                  key={item.year}
                  className={`relative flex items-center animate-fade-in ${index % 2 === 0 ? 'justify-start' : 'justify-end'}`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className={`w-5/12 ${index % 2 === 0 ? 'text-right pr-8' : 'text-left pl-8'}`}>
                    <div className="bg-gray-50 rounded-xl p-6 shadow-sm">
                      <div className="text-2xl font-bold text-brand-orange mb-2">{item.year}</div>
                      <p className="text-gray-600">{t(locale, `about.timeline.${item.year}`)}</p>
                    </div>
                  </div>
                  <div className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-brand-orange border-4 border-white shadow" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
