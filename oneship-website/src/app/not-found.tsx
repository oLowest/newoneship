import Link from 'next/link'
import { ArrowLeft, Home } from 'lucide-react'

export default function Custom404() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-navy via-navy-light to-navy">
      <div className="text-center px-4">
        <h1 className="text-8xl md:text-9xl font-bold text-white/20 mb-4">404</h1>
        <div className="relative -mt-20">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            Page Not Found
          </h2>
          <p className="text-white/60 mb-8 max-w-md mx-auto">
            抱歉，您访问的页面不存在。请检查网址是否正确，或返回首页。
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/zh"
              className="inline-flex items-center space-x-2 px-6 py-3 bg-brand-orange text-white rounded-lg font-medium hover:bg-brand-orange-dark transition-colors"
            >
              <Home className="w-5 h-5" />
              <span>返回首页</span>
            </Link>
            <Link
              href="/zh/contact"
              className="inline-flex items-center space-x-2 px-6 py-3 border border-white/30 text-white rounded-lg font-medium hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>联系我们</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
