import { useEffect, useState } from 'react'
import { LayoutDashboard, Package, Truck, Upload } from 'lucide-react'
import { StatCard } from '@/components/StatCard'
import { getDashboard, type DashboardStats } from '@/api/client'
import { Loader2 } from 'lucide-react'

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboard()
      .then(setStats)
      .finally(() => setLoading(false))
  }, [])

  const statusLabel = (s: string) => {
    const map: Record<string, string> = { success: '成功', failed: '失败', processing: '处理中' }
    return map[s] || s
  }

  const statusColor = (s: string) => {
    const map: Record<string, string> = { success: 'text-green-600', failed: 'text-red-600', processing: 'text-yellow-600' }
    return map[s] || ''
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-brand-orange animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900">仪表盘</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="运输渠道"
          value={stats?.channels ?? 0}
          icon={<Truck className="w-6 h-6" />}
          color="text-blue-600"
        />
        <StatCard
          label="运费规则"
          value={stats?.rates ?? 0}
          icon={<Package className="w-6 h-6" />}
          color="text-navy"
        />
        <StatCard
          label="上传次数"
          value={stats?.uploads ?? 0}
          icon={<Upload className="w-6 h-6" />}
          color="text-brand-orange"
        />
        <StatCard
          label="覆盖国家"
          value={stats?.countries ?? 0}
          icon={<LayoutDashboard className="w-6 h-6" />}
          color="text-emerald-600"
        />
      </div>

      {/* Recent Uploads */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">最近上传记录</h3>
        {(stats?.recentUploads.length ?? 0) === 0 ? (
          <p className="text-gray-400 text-sm">暂无上传记录</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left">
                  <th className="pb-3 pr-4 font-medium text-gray-500">文件名</th>
                  <th className="pb-3 pr-4 font-medium text-gray-500">状态</th>
                  <th className="pb-3 pr-4 font-medium text-gray-500">行数</th>
                  <th className="pb-3 font-medium text-gray-500">时间</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentUploads.map((u) => (
                  <tr key={u.id} className="border-b border-gray-50">
                    <td className="py-3 pr-4 font-medium text-gray-900">{u.filename}</td>
                    <td className={`py-3 pr-4 ${statusColor(u.status)}`}>{statusLabel(u.status)}</td>
                    <td className="py-3 pr-4 text-gray-600">{u.success_rows}/{u.total_rows}</td>
                    <td className="py-3 text-gray-500">{u.created_at?.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
