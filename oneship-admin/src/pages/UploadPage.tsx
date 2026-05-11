import { useState, useCallback, useEffect } from 'react'
import { UploadCloud, Download, Loader2, AlertCircle, CheckCircle, FileSpreadsheet } from 'lucide-react'
import { uploadExcel, downloadTemplate, getUploads, batchExpireRates, type UploadRecord } from '@/api/client'

export function UploadPage() {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [uploads, setUploads] = useState<UploadRecord[]>([])
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true)
    try {
      const data = await getUploads({ page_size: 20 })
      setUploads(data.items)
    } catch { /* ignore */ }
    setLoadingHistory(false)
  }, [])

  useEffect(() => { loadHistory() }, [loadHistory])

  const handleFile = async (file: File) => {
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      setMessage('仅支持 .xlsx 或 .xls 文件')
      setMessageType('error')
      return
    }
    setUploading(true)
    setMessage('')
    try {
      const result = await uploadExcel(file)
      setMessage(result.message)
      setMessageType('success')
      loadHistory()
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { detail?: string } } }
      setMessage(axiosErr?.response?.data?.detail || '上传失败')
      setMessageType('error')
    } finally {
      setUploading(false)
    }
  }

  const handleDownloadTemplate = async () => {
    try {
      const blob = await downloadTemplate()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'shipping_rate_template.xlsx'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      setMessage('下载模板失败')
      setMessageType('error')
    }
  }

  const handleBatchExpire = async (uploadId: string) => {
    try {
      await batchExpireRates(uploadId)
      setMessage('批量失效成功')
      setMessageType('success')
      loadHistory()
    } catch {
      setMessage('批量失效失败')
      setMessageType('error')
    }
  }

  const statusLabel = (s: string) => {
    const map: Record<string, string> = { success: '导入成功', failed: '导入失败', processing: '处理中' }
    return map[s] || s
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Excel 上传</h2>
        <button
          onClick={handleDownloadTemplate}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-navy bg-navy/5 rounded-xl hover:bg-navy/10 transition-colors"
        >
          <Download className="w-4 h-4" />
          下载模板
        </button>
      </div>

      {/* Drop zone */}
      <div
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-colors ${
          dragging ? 'border-brand-orange bg-orange-50' : 'border-gray-200 bg-white hover:border-navy/30'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          const file = e.dataTransfer.files[0]
          if (file) handleFile(file)
        }}
      >
        <FileSpreadsheet className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 mb-2">拖拽 Excel 文件到此处</p>
        <p className="text-xs text-gray-400 mb-4">支持 .xlsx / .xls 格式，最大 10MB</p>
        <label className="inline-flex items-center gap-2 px-6 py-2.5 bg-brand-orange text-white font-medium rounded-xl hover:bg-brand-orange-dark transition-colors cursor-pointer">
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <UploadCloud className="w-4 h-4" />
          )}
          {uploading ? '上传中...' : '选择文件'}
          <input
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
            }}
          />
        </label>
      </div>

      {/* Message */}
      {message && (
        <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
          messageType === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
        }`}>
          {messageType === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {message}
        </div>
      )}

      {/* Upload history */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">上传历史</h3>
        {loadingHistory ? (
          <Loader2 className="w-6 h-6 text-brand-orange animate-spin" />
        ) : uploads.length === 0 ? (
          <p className="text-gray-400 text-sm">暂无上传记录</p>
        ) : (
          <div className="space-y-3">
            {uploads.map((u) => (
              <div key={u.id} className="border border-gray-100 rounded-xl">
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3">
                    <FileSpreadsheet className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{u.filename}</p>
                      <p className="text-xs text-gray-400">
                        {u.success_rows}/{u.total_rows} 行 · {u.created_at?.slice(0, 10)} · 上传者: {u.uploaded_by_name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      u.status === 'success' ? 'bg-green-50 text-green-600' : u.status === 'failed' ? 'bg-red-50 text-red-600' : 'bg-yellow-50 text-yellow-600'
                    }`}>
                      {statusLabel(u.status)}
                    </span>
                    {u.error_details && u.error_details.length > 0 && (
                      <button
                        onClick={() => setExpandedId(expandedId === u.id ? null : u.id)}
                        className="text-xs text-gray-400 hover:text-gray-600"
                      >
                        {expandedId === u.id ? '收起' : '详情'}
                      </button>
                    )}
                    {u.status === 'success' && u.success_rows > 0 && (
                      <button
                        onClick={() => handleBatchExpire(u.id)}
                        className="text-xs text-red-400 hover:text-red-600 px-2 py-1 rounded-lg hover:bg-red-50"
                      >
                        失效
                      </button>
                    )}
                  </div>
                </div>
                {expandedId === u.id && u.error_details && (
                  <div className="border-t border-gray-100 px-4 py-3 bg-red-50/50 text-xs text-red-600 space-y-1 rounded-b-xl max-h-40 overflow-auto">
                    {u.error_details.map((e, i) => (
                      <p key={i}>行 {e.row}: {e.message}</p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
