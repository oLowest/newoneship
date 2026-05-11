import { useEffect, useState, useCallback } from 'react'
import { Loader2, Pencil, Trash2, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { getRates, getChannels, updateRate, deleteRate, type RateCard, type Channel } from '@/api/client'

export function RateListPage() {
  const [rates, setRates] = useState<RateCard[]>([])
  const [channels, setChannels] = useState<Channel[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [filterChannel, setFilterChannel] = useState('')
  const [filterDest, setFilterDest] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<Record<string, string>>({})
  const pageSize = 15

  const loadRates = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getRates({
        page,
        page_size: pageSize,
        channel_code: filterChannel || undefined,
        dest_country: filterDest || undefined,
      })
      setRates(data.items)
      setTotal(data.total)
    } catch { /* ignore */ }
    setLoading(false)
  }, [page, filterChannel, filterDest])

  useEffect(() => {
    loadRates()
    getChannels().then(setChannels).catch(() => {})
  }, [loadRates])

  useEffect(() => {
    setPage(1)
  }, [filterChannel, filterDest])

  const handleEdit = (rate: RateCard) => {
    setEditingId(rate.id)
    setEditValues({
      base_price: String(rate.base_price),
      price_per_kg: String(rate.price_per_kg),
      weight_min: String(rate.weight_min),
      weight_max: rate.weight_max != null ? String(rate.weight_max) : '',
    })
  }

  const handleSave = async (id: string) => {
    try {
      await updateRate(id, {
        base_price: parseFloat(editValues.base_price) || 0,
        price_per_kg: parseFloat(editValues.price_per_kg) || 0,
        weight_min: parseFloat(editValues.weight_min) || 0,
        weight_max: editValues.weight_max ? parseFloat(editValues.weight_max) : null,
      })
      setEditingId(null)
      loadRates()
    } catch { /* ignore */ }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除此规则？')) return
    try {
      await deleteRate(id)
      loadRates()
    } catch { /* ignore */ }
  }

  const totalPages = Math.ceil(total / pageSize)

  const typeLabel = (t: string) => ({ express: '快递', air: '空运', sea: '海运', rail: '铁路' } as Record<string, string>)[t] || t

  return (
    <div className="space-y-6 max-w-full">
      <h2 className="text-2xl font-bold text-gray-900">运费规则管理</h2>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={filterChannel}
          onChange={(e) => setFilterChannel(e.target.value)}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm focus:border-navy focus:ring-2 focus:ring-navy/20 outline-none"
        >
          <option value="">全部渠道</option>
          {channels.map((ch) => (
            <option key={ch.code} value={ch.code}>{ch.name}</option>
          ))}
        </select>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={filterDest}
            onChange={(e) => setFilterDest(e.target.value.toUpperCase())}
            className="rounded-xl border border-gray-200 bg-white pl-9 pr-4 py-2 text-sm focus:border-navy focus:ring-2 focus:ring-navy/20 outline-none"
            placeholder="目的国代码 (US, GB...)"
          />
        </div>
        <span className="text-sm text-gray-400 self-center ml-auto">共 {total} 条</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-brand-orange animate-spin" />
          </div>
        ) : rates.length === 0 ? (
          <div className="text-center py-16 text-gray-400">暂无数据</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left bg-gray-50/50">
                <th className="px-4 py-3 font-medium text-gray-500">渠道</th>
                <th className="px-4 py-3 font-medium text-gray-500">类型</th>
                <th className="px-4 py-3 font-medium text-gray-500">路线</th>
                <th className="px-4 py-3 font-medium text-gray-500 text-right">重量范围</th>
                <th className="px-4 py-3 font-medium text-gray-500 text-right">首重价</th>
                <th className="px-4 py-3 font-medium text-gray-500 text-right">续重单价</th>
                <th className="px-4 py-3 font-medium text-gray-500 text-center">生效日期</th>
                <th className="px-4 py-3 font-medium text-gray-500 text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {rates.map((r) => (
                <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{r.channel_name}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-navy/10 text-navy">
                      {typeLabel(r.channel_code.includes('sea') ? 'sea' : r.channel_code.includes('rail') ? 'rail' : r.channel_code.includes('e_packet') || r.channel_code.includes('yuntu') || r.channel_code.includes('yanwen') ? 'air' : 'express')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {r.origin_country} → {r.dest_country}
                  </td>
                  {editingId === r.id ? (
                    <>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          <input value={editValues.weight_min} onChange={(e) => setEditValues({...editValues, weight_min: e.target.value})} className="w-16 text-right border rounded px-1 py-0.5 text-xs" />
                          <span>-</span>
                          <input value={editValues.weight_max} onChange={(e) => setEditValues({...editValues, weight_max: e.target.value})} className="w-16 text-right border rounded px-1 py-0.5 text-xs" />
                        </div>
                      </td>
                      <td className="px-4 py-3"><input value={editValues.base_price} onChange={(e) => setEditValues({...editValues, base_price: e.target.value})} className="w-20 text-right border rounded px-1 py-0.5 text-xs" /></td>
                      <td className="px-4 py-3"><input value={editValues.price_per_kg} onChange={(e) => setEditValues({...editValues, price_per_kg: e.target.value})} className="w-20 text-right border rounded px-1 py-0.5 text-xs" /></td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 text-right text-gray-600">{r.weight_min}{r.weight_max != null ? ` - ${r.weight_max}` : '+'} kg</td>
                      <td className="px-4 py-3 text-right text-gray-600">{r.base_price.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-gray-600">{r.price_per_kg.toFixed(2)}/kg</td>
                    </>
                  )}
                  <td className="px-4 py-3 text-center text-gray-500 text-xs">
                    {r.effective_date}{r.expire_date ? <span className="text-red-400 block">至 {r.expire_date}</span> : null}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1">
                      {editingId === r.id ? (
                        <>
                          <button onClick={() => handleSave(r.id)} className="text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded">保存</button>
                          <button onClick={() => setEditingId(null)} className="text-xs text-gray-400 hover:bg-gray-100 px-2 py-1 rounded">取消</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => handleEdit(r)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-navy">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(r.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100">
            <span className="text-sm text-gray-400">第 {page}/{totalPages} 页</span>
            <div className="flex gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
