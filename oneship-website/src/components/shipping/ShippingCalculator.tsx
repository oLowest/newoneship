'use client'

import { useState, useEffect, useCallback } from 'react'
import { t, type Locale } from '@/lib/i18n'
import { getCountries, getChannels, calculateShipping, type CountryItem, type ChannelItem, type ShippingResult } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Truck, Search, Loader2, AlertCircle } from 'lucide-react'

interface ShippingCalculatorProps {
  locale: Locale
}

export function ShippingCalculator({ locale }: ShippingCalculatorProps) {
  const [countries, setCountries] = useState<CountryItem[]>([])
  const [channels, setChannels] = useState<ChannelItem[]>([])
  const [origin, setOrigin] = useState('CN')
  const [dest, setDest] = useState('US')
  const [weight, setWeight] = useState('1.0')
  const [channel, setChannel] = useState('')
  const [results, setResults] = useState<ShippingResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [countriesData, channelsData] = await Promise.all([
          getCountries(),
          getChannels(),
        ])
        setCountries(countriesData)
        setChannels(channelsData)
      } catch {
        setError(t(locale, 'shipping.loadError'))
      } finally {
        setDataLoading(false)
      }
    }
    loadData()
  }, [locale])

  const handleCalculate = useCallback(async () => {
    const weightNum = parseFloat(weight)
    if (!origin || !dest || isNaN(weightNum) || weightNum <= 0) {
      setError(t(locale, 'shipping.invalidInput'))
      return
    }
    setLoading(true)
    setError('')
    setSearched(true)
    try {
      const res = await calculateShipping({
        origin_country: origin,
        dest_country: dest,
        weight: weightNum,
        channel_code: channel || undefined,
      })
      setResults(res.results)
    } catch {
      setError(t(locale, 'shipping.calcError'))
    } finally {
      setLoading(false)
    }
  }, [origin, dest, weight, channel, locale])

  const typeLabel = (type: string) => {
    const labels: Record<string, string> = {
      express: locale === 'zh' ? '快递' : 'Express',
      air: locale === 'zh' ? '空运' : 'Air',
      sea: locale === 'zh' ? '海运' : 'Sea',
      rail: locale === 'zh' ? '铁路' : 'Rail',
    }
    return labels[type] || type
  }

  const countryLabel = (c: CountryItem) =>
    locale === 'zh' ? `${c.name_zh} (${c.code})` : `${c.name_en} (${c.code})`

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy via-navy-light to-navy-dark">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        {/* Hero area - always visible */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-orange/10 mb-6">
            <Truck className="w-8 h-8 text-brand-orange" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
            {t(locale, 'shipping.title')}
          </h1>
          <p className="text-lg text-white/60">{t(locale, 'shipping.subtitle')}</p>
        </div>

        {dataLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-brand-orange animate-spin" />
          </div>
        ) : (
          <>
            {/* Calculator card */}
            <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {/* Origin */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {t(locale, 'shipping.origin')}
                  </label>
                  <select
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-navy focus:ring-2 focus:ring-navy/20 outline-none transition-colors"
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>{countryLabel(c)}</option>
                    ))}
                  </select>
                </div>

                {/* Destination */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {t(locale, 'shipping.destination')}
                  </label>
                  <select
                    value={dest}
                    onChange={(e) => setDest(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-navy focus:ring-2 focus:ring-navy/20 outline-none transition-colors"
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>{countryLabel(c)}</option>
                    ))}
                  </select>
                </div>

                {/* Weight */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {t(locale, 'shipping.weight')}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      max="99999"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-navy focus:ring-2 focus:ring-navy/20 outline-none transition-colors"
                      placeholder="3.5"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">kg</span>
                  </div>
                </div>

                {/* Channel (optional) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {t(locale, 'shipping.channel')}
                  </label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-navy focus:ring-2 focus:ring-navy/20 outline-none transition-colors"
                  >
                    <option value="">{t(locale, 'shipping.allChannels')}</option>
                    {channels.map((ch) => (
                      <option key={ch.code} value={ch.code}>{ch.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-center">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleCalculate}
                  disabled={loading}
                  className="min-w-[200px]"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  ) : (
                    <Search className="w-5 h-5 mr-2" />
                  )}
                  {t(locale, 'shipping.calculate')}
                </Button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-6 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            {/* Results table */}
            {searched && !error && (
              <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8">
                {results.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Truck className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>{t(locale, 'shipping.noResults')}</p>
                  </div>
                ) : (
                  <>
                    <h3 className="text-lg font-semibold text-navy mb-4">
                      {t(locale, 'shipping.resultsTitle')}
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-100 text-left">
                            <th className="pb-3 pr-4 font-medium text-gray-500">{t(locale, 'shipping.tableChannel')}</th>
                            <th className="pb-3 pr-4 font-medium text-gray-500">{t(locale, 'shipping.tableType')}</th>
                            <th className="pb-3 pr-4 font-medium text-gray-500 text-right">{t(locale, 'shipping.tableUnitPrice')}</th>
                            <th className="pb-3 pr-4 font-medium text-gray-500 text-right">{t(locale, 'shipping.tableTotal')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.map((r, i) => (
                            <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                              <td className="py-3 pr-4 font-medium text-gray-900">{r.channel}</td>
                              <td className="py-3 pr-4">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-navy/10 text-navy">
                                  {typeLabel(r.type)}
                                </span>
                              </td>
                              <td className="py-3 pr-4 text-right text-gray-600">
                                <div>{r.base_price.toFixed(2)} {r.currency}</div>
                                <div className="text-xs text-gray-400">
                                  +{r.price_per_kg.toFixed(2)}/{t(locale, 'shipping.perKg')}
                                </div>
                              </td>
                              <td className="py-3 text-right">
                                <span className="text-lg font-bold text-brand-orange">
                                  {r.total_price.toFixed(2)}
                                </span>
                                <span className="text-xs text-gray-400 ml-1">{r.currency}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="mt-6 pt-4 border-t border-gray-100 flex items-start gap-2 text-xs text-gray-400">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                      {t(locale, 'shipping.disclaimer')}
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
