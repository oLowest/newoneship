import { locales, t, type Locale } from '@/lib/i18n'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Button } from '@/components/ui/Button'
import { MapPin, Phone, Mail, MessageCircle, Clock } from 'lucide-react'

interface ContactPageProps {
  params: Promise<{ locale: Locale }>
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale } = await params

  return (
    <>
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 bg-gradient-to-br from-navy via-navy-light to-navy">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 animate-fade-in">
            {t(locale, 'contact.heroTitle')}
          </h1>
          <p className="text-xl text-white/80 animate-fade-in-delay">
            {t(locale, 'contact.heroSubtitle')}
          </p>
        </div>
      </section>

      {/* Contact Info & Form Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold text-navy mb-8">{t(locale, 'contact.info.title')}</h2>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-lg bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-6 h-6 text-brand-orange" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-navy">{t(locale, 'contact.info.address')}</h3>
                    <p className="text-gray-600">{t(locale, 'contact.info.addressValue')}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-lg bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-brand-orange" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-navy">{t(locale, 'contact.info.phone')}</h3>
                    <p className="text-gray-600">+86 755 8888 8888</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-lg bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-brand-orange" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-navy">{t(locale, 'contact.info.email')}</h3>
                    <p className="text-gray-600">hello@oneship.com</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-lg bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="w-6 h-6 text-brand-orange" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-navy">{t(locale, 'contact.info.whatsapp')}</h3>
                    <p className="text-gray-600">+86 138 8888 8888</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-lg bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-6 h-6 text-brand-orange" />
                  </div>
                  <div>
                    <p className="text-gray-600">{t(locale, 'contact.info.hours')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quote Form */}
            <div className="bg-gray-50 rounded-2xl p-8 animate-fade-in-delay">
              <h2 className="text-2xl font-bold text-navy mb-6">{t(locale, 'contact.form.title')}</h2>
              
              <form action="#" method="POST" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t(locale, 'contact.form.name')} *
                    </label>
                    <input
                      type="text"
                      required
                      name="name"
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-orange focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t(locale, 'contact.form.email')} *
                    </label>
                    <input
                      type="email"
                      required
                      name="email"
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-orange focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t(locale, 'contact.form.company')}
                    </label>
                    <input
                      type="text"
                      name="company"
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-orange focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t(locale, 'contact.form.website')}
                    </label>
                    <input
                      type="url"
                      name="website"
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-orange focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t(locale, 'contact.form.message')}
                  </label>
                  <textarea
                    rows={4}
                    name="message"
                    placeholder={t(locale, 'contact.form.messagePlaceholder')}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-brand-orange focus:border-transparent"
                  />
                </div>

                <Button type="submit" variant="primary" size="lg" className="w-full">
                  {t(locale, 'contact.form.submit')}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
