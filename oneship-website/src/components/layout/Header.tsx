'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { t, type Locale } from '@/lib/i18n'
import { Menu, X, Globe } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { clsx } from 'clsx'

interface HeaderProps {
  locale: Locale
}

export function Header({ locale }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { href: `/${locale}`, label: t(locale, 'nav.home') },
    { href: `/${locale}/about`, label: t(locale, 'nav.about') },
    { href: `/${locale}#services`, label: t(locale, 'nav.services') },
    { href: `/${locale}/shipping`, label: t(locale, 'nav.shipping') },
    { href: `/${locale}/contact`, label: t(locale, 'nav.contact') },
  ]

  const otherLocale = locale === 'zh' ? 'en' : 'zh'

  return (
    <header
      className={clsx(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        isScrolled
          ? 'bg-white shadow-lg py-3'
          : 'bg-transparent py-5'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href={`/${locale}`} className="flex items-center space-x-2">
            <span
              className={clsx(
                'text-2xl font-bold',
                isScrolled ? 'text-navy' : 'text-white'
              )}
            >
              Oneship
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  'font-medium transition-colors',
                  isScrolled
                    ? 'text-gray-700 hover:text-navy'
                    : 'text-white/90 hover:text-white'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Side */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Language Switcher */}
            <Link
              href={`/${otherLocale}`}
              className={clsx(
                'flex items-center space-x-1 font-medium transition-colors',
                isScrolled
                  ? 'text-gray-700 hover:text-navy'
                  : 'text-white/90 hover:text-white'
              )}
            >
              <Globe className="w-4 h-4" />
              <span>{otherLocale === 'zh' ? '中文' : 'EN'}</span>
            </Link>

            {/* CTA Button */}
            <Link href={`/${locale}/contact`}>
              <Button
                variant="primary"
                size="sm"
                className={!isScrolled ? 'shadow-xl' : ''}
              >
                {t(locale, 'nav.cta')}
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className={clsx('w-6 h-6', isScrolled ? 'text-navy' : 'text-white')} />
            ) : (
              <Menu className={clsx('w-6 h-6', isScrolled ? 'text-navy' : 'text-white')} />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4">
            <nav className="flex flex-col space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={clsx(
                    'font-medium transition-colors',
                    isScrolled ? 'text-gray-700' : 'text-white'
                  )}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href={`/${otherLocale}`}
                className={clsx(
                  'flex items-center space-x-1 font-medium',
                  isScrolled ? 'text-gray-700' : 'text-white'
                )}
              >
                <Globe className="w-4 h-4" />
                <span>{otherLocale === 'zh' ? '中文' : 'EN'}</span>
              </Link>
              <Link href={`/${locale}/contact`} onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="primary" size="sm">
                  {t(locale, 'nav.cta')}
                </Button>
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
