import Link from 'next/link'
import { t, type Locale } from '@/lib/i18n'
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react'

interface FooterProps {
  locale: Locale
}

export function Footer({ locale }: FooterProps) {
  const quickLinks = [
    { href: `/${locale}`, label: locale === 'zh' ? '首页' : 'Home' },
    { href: `/${locale}/about`, label: locale === 'zh' ? '关于我们' : 'About' },
    { href: `/${locale}/shipping`, label: locale === 'zh' ? '运费计算' : 'Shipping Rates' },
    { href: `/${locale}/contact`, label: locale === 'zh' ? '联系我们' : 'Contact' },
  ]

  const services = [
    locale === 'zh' ? '产品采购' : 'Product Sourcing',
    locale === 'zh' ? '仓储管理' : 'Warehousing',
    locale === 'zh' ? '代发货服务' : 'Dropshipping',
    locale === 'zh' ? '品牌定制' : 'Branding',
    locale === 'zh' ? '全球物流' : 'Global Shipping',
  ]

  return (
    <footer className="bg-navy text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <div>
            <h3 className="text-2xl font-bold mb-4">Oneship</h3>
            <p className="text-white/70 mb-6">{t(locale, 'footer.description')}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">{t(locale, 'footer.quickLinks')}</h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/70 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-lg font-semibold mb-4">{t(locale, 'footer.services')}</h4>
            <ul className="space-y-3">
              {services.map((service) => (
                <li key={service}>
                  <span className="text-white/70">{service}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-4">{t(locale, 'footer.contact')}</h4>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 mt-0.5 text-brand-orange" />
                <span className="text-white/70">{t(locale, 'footer.address')}</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-brand-orange" />
                <span className="text-white/70">{t(locale, 'footer.phone')}</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-brand-orange" />
                <span className="text-white/70">{t(locale, 'footer.email')}</span>
              </li>
              <li className="flex items-center space-x-3">
                <MessageCircle className="w-5 h-5 text-brand-orange" />
                <span className="text-white/70">{t(locale, 'footer.whatsapp')}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 mt-12 pt-8 text-center">
          <p className="text-white/50">{t(locale, 'footer.copyright')}</p>
        </div>
      </div>
    </footer>
  )
}
