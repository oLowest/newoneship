interface StatCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
  color?: string
}

export function StatCard({ label, value, icon, color = 'text-navy' }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} bg-current/10`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  )
}
