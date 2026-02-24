import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getExamResults } from '../api'
import { ArrowLeft, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

export default function Results() {
  const { candidateId } = useParams()
  const navigate = useNavigate()
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await getExamResults(candidateId)
        setResults(response.data)
      } catch (err) {
        console.error('Failed to fetch results:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchResults()
  }, [candidateId])

  if (loading) return <div className="flex justify-center items-center min-h-screen text-purple-700">Loading...</div>

  const getRiskColor = (level) => {
    switch (level) {
      case 'high': return 'bg-red-100 text-red-700 border-red-300'
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-300'
      default: return 'bg-green-100 text-green-700 border-green-300'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-purple-100 p-8">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-purple-700 mb-8 hover:text-purple-800">
          <ArrowLeft size={20} /> Back to Dashboard
        </button>

        {results && (
          <div className="space-y-6">
            {/* Score Card */}
            <div className="glass rounded-3xl p-8 shadow-xl">
              <h1 className="text-4xl font-bold gradient-text mb-2">{results.candidate_name}</h1>
              <p className="text-gray-600 mb-6">Exam Results</p>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-5xl font-bold text-purple-600 mb-2">{results.score}%</div>
                  <p className="text-gray-600">Final Score</p>
                </div>
                <div className="text-center">
                  <div className="text-5xl font-bold text-indigo-600 mb-2">{results.correct_answers}/{results.total_questions}</div>
                  <p className="text-gray-600">Correct Answers</p>
                </div>
                <div className="text-center">
                  <div className="text-5xl font-bold text-pink-600 mb-2">{results.suspicious_activities}</div>
                  <p className="text-gray-600">Suspicious Activities</p>
                </div>
                <div className="text-center">
                  <div className={`text-5xl font-bold mb-2 ${results.plagiarism_score > 0.7 ? 'text-red-600' : results.plagiarism_score > 0.5 ? 'text-yellow-600' : 'text-green-600'}`}>
                    {(results.plagiarism_score * 100).toFixed(1)}%
                  </div>
                  <p className="text-gray-600">Plagiarism Score</p>
                </div>
              </div>
            </div>

            {/* Risk Level */}
            <div className={`glass rounded-2xl p-6 border ${getRiskColor(results.risk_level)}`}>
              <div className="flex items-center gap-3">
                {results.risk_level === 'high' && <AlertTriangle size={24} />}
                {results.risk_level === 'medium' && <AlertTriangle size={24} />}
                {results.risk_level === 'low' && <CheckCircle size={24} />}
                <div>
                  <p className="font-bold capitalize">Risk Level: {results.risk_level}</p>
                  <p className="text-sm opacity-90">
                    {results.risk_level === 'high' && 'Multiple integrity concerns detected'}
                    {results.risk_level === 'medium' && 'Some suspicious patterns detected'}
                    {results.risk_level === 'low' && 'Exam completed with normal patterns'}
                  </p>
                </div>
              </div>
            </div>

            {/* Answers */}
            <div className="glass rounded-3xl p-8 shadow-xl">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Answer Review</h2>
              <div className="space-y-4">
                {results.answers.map((ans, i) => (
                  <div key={i} className="border border-purple-200 rounded-xl p-4 hover:bg-purple-50 transition-colors">
                    <div className="flex items-start gap-3">
                      {ans.is_correct ? (
                        <CheckCircle className="text-green-500 mt-1" size={20} />
                      ) : (
                        <XCircle className="text-red-500 mt-1" size={20} />
                      )}
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800 mb-2">{ans.q}</p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <p className="text-gray-600">Your Answer:</p>
                            <p className={ans.is_correct ? 'text-green-600 font-semibold' : 'text-red-600'}>{ans.submitted}</p>
                          </div>
                          {!ans.is_correct && (
                            <div>
                              <p className="text-gray-600">Correct Answer:</p>
                              <p className="text-green-600 font-semibold">{ans.correct}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
