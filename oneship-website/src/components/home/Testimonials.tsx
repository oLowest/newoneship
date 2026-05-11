import { t, type Locale } from '@/lib/i18n'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Quote } from 'lucide-react'

const testimonials = [
  {
    name: 'Michael Chen',
    company: 'TechGadgets Store',
    quote: 'Oneship has transformed our business. With their help, we scaled from 100 orders a day to over 3,000. Their team is incredibly responsive and the quality is always consistent.',
    avatar: 'MC',
  },
  {
    name: 'Sarah Johnson',
    company: 'StyleHub Boutique',
    quote: 'The white-label branding service is a game-changer. Our customers now receive beautifully packaged products with our brand, which has significantly increased repeat purchases.',
    avatar: 'SJ',
  },
  {
    name: 'David Wang',
    company: 'HomeDecor Plus',
    quote: 'I was skeptical at first, but Oneship exceeded all expectations. Fast shipping, great communication, and they handle everything seamlessly. Highly recommended!',
    avatar: 'DW',
  },
]

interface TestimonialsProps {
  locale: Locale
}

export function Testimonials({ locale }: TestimonialsProps) {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t(locale, 'testimonials.title')} subtitle={t(locale, 'testimonials.subtitle')} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-8 shadow-lg relative animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <Quote className="absolute top-6 right-6 w-8 h-8 text-brand-orange/20" />
              
              <p className="text-gray-600 mb-6 relative z-10">
                "{testimonial.quote}"
              </p>
              
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full bg-navy text-white flex items-center justify-center font-semibold">
                  {testimonial.avatar}
                </div>
                <div>
                  <div className="font-semibold text-navy">{testimonial.name}</div>
                  <div className="text-sm text-gray-500">{testimonial.company}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
