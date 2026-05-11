import { t, type Locale } from '@/lib/i18n'

const platformLogos = [
  { name: 'Shopify', color: '#96BF48' },
  { name: 'WooCommerce', color: '#96588A' },
  { name: 'Amazon', color: '#FF9900' },
  { name: 'eBay', color: '#E53238' },
  { name: 'Etsy', color: '#F56400' },
  { name: 'AliExpress', color: '#FF4747' },
]

interface PlatformLogosProps {
  locale: Locale
}

export function PlatformLogos({ locale }: PlatformLogosProps) {
  return (
    <section className="py-16 bg-gray-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-gray-500 mb-8">{t(locale, 'platforms.title')}</p>
        
        <div className="relative">
          <div className="flex space-x-12 items-center animate-scroll">
            {[...platformLogos, ...platformLogos].map((platform, index) => (
              <div
                key={index}
                className="flex-shrink-0 px-8 py-4 bg-white rounded-lg shadow-sm flex items-center justify-center min-w-[150px]"
              >
                <span
                  className="text-xl font-bold"
                  style={{ color: platform.color }}
                >
                  {platform.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
