import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAnalytics } from '../api'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { ArrowLeft, BarChart3 } from 'lucide-react'

export default function Analytics() {
  const navigate = useNavigate()
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await getAnalytics()
        setAnalytics(response.data)
      } catch (err) {
        console.error('Failed to fetch analytics:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [])

  if (loading) return <div className="flex justify-center items-center min-h-screen text-purple-700">Loading...</div>

  const riskData = analytics ? [
    { name: 'Low Risk', value: analytics.low_risk_count, fill: '#10b981' },
    { name: 'Medium Risk', value: analytics.medium_risk_count, fill: '#f59e0b' },
    { name: 'High Risk', value: analytics.high_risk_count, fill: '#ef4444' }
  ] : []

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-purple-100 p-8">
      <div className="max-w-6xl mx-auto">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-purple-700 mb-8 hover:text-purple-800">
          <ArrowLeft size={20} /> Back to Dashboard
        </button>

        {analytics && (
          <div className="space-y-8">
            <h1 className="text-4xl font-bold gradient-text">System Analytics</h1>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass rounded-2xl p-6 shadow-lg">
                <p className="text-gray-600 text-sm mb-2">Total Exams</p>
                <p className="text-4xl font-bold text-purple-600">{analytics.total_exams}</p>
              </div>
              <div className="glass rounded-2xl p-6 shadow-lg">
                <p className="text-gray-600 text-sm mb-2">Total Candidates</p>
                <p className="text-4xl font-bold text-indigo-600">{analytics.total_candidates}</p>
              </div>
            </div>

            {/* Charts */}
            <div className="glass rounded-3xl p-8 shadow-xl">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <BarChart3 size={24} className="text-purple-600" /> Risk Distribution
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={riskData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={100} fill="#8884d8" dataKey="value">
                    {riskData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
