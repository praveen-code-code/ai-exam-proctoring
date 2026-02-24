import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { startExam } from '../api'
import { Play, ArrowLeft } from 'lucide-react'

export default function StartExam() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    candidate_name: '',
    candidate_email: '',
    title: 'General Knowledge Test',
    duration: 60,
    questions: [
      { text: 'What is the capital of France?', options: ['Paris', 'London', 'Berlin', 'Madrid'], correct: 'Paris' },
      { text: 'Which planet is closest to the sun?', options: ['Venus', 'Mercury', 'Earth', 'Mars'], correct: 'Mercury' },
    ]
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await startExam({
        ...formData,
        total_questions: formData.questions.length
      })
      if (response.data.success) {
        navigate(`/results/${response.data.candidate_id}`)
      }
    } catch (err) {
      setError('Failed to start exam')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-purple-100 p-8">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-purple-700 mb-8 hover:text-purple-800">
          <ArrowLeft size={20} /> Back to Dashboard
        </button>

        <div className="glass rounded-3xl p-8 shadow-xl">
          <h1 className="text-4xl font-bold gradient-text mb-8">Start New Exam</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Candidate Name</label>
                <input
                  type="text"
                  name="candidate_name"
                  value={formData.candidate_name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-purple-200 focus:border-purple-500 focus:outline-none bg-white/50"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  name="candidate_email"
                  value={formData.candidate_email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-purple-200 focus:border-purple-500 focus:outline-none bg-white/50"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Exam Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-purple-200 focus:border-purple-500 focus:outline-none bg-white/50"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (minutes)</label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-purple-200 focus:border-purple-500 focus:outline-none bg-white/50"
                  min="30"
                  required
                />
              </div>
            </div>

            {error && <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-xl">{error}</div>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 transition-all"
            >
              <Play size={20} /> {loading ? 'Starting...' : 'Start Exam'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
