import { useNavigate } from 'react-router-dom'
import { BookOpen, BarChart3, Clock, Users } from 'lucide-react'

export default function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-purple-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold gradient-text mb-3">AI Exam Proctoring System</h1>
          <p className="text-gray-600 text-lg">Advanced proctoring with AI-powered integrity verification</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {[
            { icon: BookOpen, label: 'Active Exams', value: '24', color: 'bg-purple-100' },
            { icon: Users, label: 'Total Candidates', value: '1,250', color: 'bg-indigo-100' },
            { icon: Clock, label: 'Avg Duration', value: '1h 30m', color: 'bg-pink-100' },
            { icon: BarChart3, label: 'Avg Score', value: '78.5%', color: 'bg-purple-100' },
          ].map((stat, i) => (
            <div key={i} className="glass rounded-2xl p-6 hover:shadow-lg transition-shadow">
              <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                <stat.icon className="text-purple-700" size={24} />
              </div>
              <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-purple-900">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: 'Start New Exam',
              description: 'Begin a new proctored examination',
              icon: BookOpen,
              onClick: () => navigate('/start-exam'),
              color: 'from-purple-500 to-indigo-600'
            },
            {
              title: 'View Analytics',
              description: 'Analyze exam performance and integrity metrics',
              icon: BarChart3,
              onClick: () => navigate('/analytics'),
              color: 'from-indigo-500 to-purple-600'
            },
          ].map((card, i) => (
            <div
              key={i}
              onClick={card.onClick}
              className="glass rounded-2xl p-8 cursor-pointer hover:shadow-xl transition-all hover:-translate-y-1"
            >
              <div className={`bg-gradient-to-br ${card.color} w-14 h-14 rounded-xl flex items-center justify-center mb-6`}>
                <card.icon className="text-white" size={28} />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{card.title}</h3>
              <p className="text-gray-600">{card.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
