'use client'

import { useState } from 'react'
import { Film, Scissors, Sparkles, ArrowRight, Copy, Check } from 'lucide-react'

interface ScenePart {
  partNumber: number
  title: string
  content: string
  context: string
  shots: Shot[]
}

interface Shot {
  shotNumber: number
  type: string
  description: string
  prompt: string
}

export default function Home() {
  const [mainScene, setMainScene] = useState('')
  const [sceneParts, setSceneParts] = useState<ScenePart[]>([])
  const [currentPartIndex, setCurrentPartIndex] = useState<number | null>(null)
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null)

  const breakSceneIntoParts = () => {
    if (!mainScene.trim()) return

    const sentences = mainScene.split(/[।.!?]\s+/).filter(s => s.trim())
    const totalSentences = sentences.length
    const partsCount = Math.ceil(totalSentences / 3)
    const parts: ScenePart[] = []

    for (let i = 0; i < partsCount; i++) {
      const start = i * 3
      const end = Math.min(start + 3, totalSentences)
      const partContent = sentences.slice(start, end).join('। ') + '।'

      const previousContext = i > 0
        ? `पिछले भाग में: ${sentences.slice(Math.max(0, start - 2), start).join('। ')}।`
        : ''

      const nextContext = end < totalSentences
        ? `आगे: ${sentences.slice(end, Math.min(end + 2, totalSentences)).join('। ')}।`
        : ''

      const fullContext = [previousContext, nextContext].filter(c => c).join('\n')

      parts.push({
        partNumber: i + 1,
        title: `Scene Part ${i + 1}`,
        content: partContent,
        context: fullContext,
        shots: []
      })
    }

    setSceneParts(parts)
    setCurrentPartIndex(0)
  }

  const generateShotsForPart = (partIndex: number) => {
    const part = sceneParts[partIndex]
    if (!part) return

    const shotTypes = [
      { type: 'Wide Shot (WS)', prefix: 'पूरा दृश्य दिखाते हुए' },
      { type: 'Medium Shot (MS)', prefix: 'मध्यम दूरी से' },
      { type: 'Close-Up (CU)', prefix: 'करीब से' },
      { type: 'Over-the-Shoulder (OTS)', prefix: 'कंधे के ऊपर से' }
    ]

    const sentences = part.content.split(/[।.!?]/).filter(s => s.trim())
    const generatedShots: Shot[] = []

    sentences.forEach((sentence, idx) => {
      const shotType = shotTypes[idx % shotTypes.length]
      const contextPrefix = part.context ? `Context: ${part.context}\n\n` : ''

      generatedShots.push({
        shotNumber: idx + 1,
        type: shotType.type,
        description: sentence.trim(),
        prompt: `${contextPrefix}${shotType.prefix}: ${sentence.trim()}, cinematic lighting, professional camera work, high quality`
      })
    })

    const updatedParts = [...sceneParts]
    updatedParts[partIndex].shots = generatedShots
    setSceneParts(updatedParts)
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(id)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Film className="w-12 h-12 text-purple-600" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              AI Video Scene Manager
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            लंबे Scene को छोटे भागों में तोड़ें और हर भाग के लिए Context के साथ Shots generate करें
          </p>
        </div>

        {/* Main Scene Input */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-purple-600" />
            <h2 className="text-2xl font-bold text-gray-800">Main Scene (मुख्य दृश्य)</h2>
          </div>
          <textarea
            value={mainScene}
            onChange={(e) => setMainScene(e.target.value)}
            placeholder="अपना पूरा scene यहां लिखें... उदाहरण: राज सुबह उठता है। वह खिड़की खोलता है। बाहर सूरज चमक रहा है। वह तैयार होकर बाहर निकलता है..."
            className="w-full h-40 p-4 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 resize-none text-lg"
          />
          <button
            onClick={breakSceneIntoParts}
            disabled={!mainScene.trim()}
            className="mt-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Scissors className="w-5 h-5" />
            Scene को Parts में तोड़ें
          </button>
        </div>

        {/* Scene Parts */}
        {sceneParts.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Film className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-800">Scene Parts (दृश्य भाग)</h2>
            </div>

            {sceneParts.map((part, idx) => (
              <div
                key={idx}
                className={`bg-white rounded-2xl shadow-xl p-6 border-2 transition-all ${
                  currentPartIndex === idx ? 'border-purple-500' : 'border-transparent'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-purple-600">
                    Part {part.partNumber} का Scene
                  </h3>
                  <span className="bg-purple-100 text-purple-700 px-4 py-1 rounded-full text-sm font-semibold">
                    {part.shots.length} Shots
                  </span>
                </div>

                {/* Scene Content */}
                <div className="mb-4 p-4 bg-blue-50 rounded-xl">
                  <h4 className="font-semibold text-gray-700 mb-2">Scene Content:</h4>
                  <p className="text-gray-800 leading-relaxed">{part.content}</p>
                </div>

                {/* Context */}
                {part.context && (
                  <div className="mb-4 p-4 bg-yellow-50 rounded-xl border-l-4 border-yellow-400">
                    <h4 className="font-semibold text-gray-700 mb-2">📝 Context (AI को याद रखने के लिए):</h4>
                    <p className="text-gray-700 text-sm whitespace-pre-line">{part.context}</p>
                  </div>
                )}

                {/* Generate Shots Button */}
                {part.shots.length === 0 ? (
                  <button
                    onClick={() => generateShotsForPart(idx)}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2"
                  >
                    <ArrowRight className="w-5 h-5" />
                    इस Part के लिए Shots Generate करें
                  </button>
                ) : (
                  <div className="mt-4">
                    <h4 className="font-bold text-gray-800 mb-3 text-lg">🎬 Generated Shots:</h4>
                    <div className="space-y-3">
                      {part.shots.map((shot) => (
                        <div key={shot.shotNumber} className="p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border-l-4 border-green-500">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <span className="font-bold text-green-700">Shot {shot.shotNumber}</span>
                              <span className="ml-3 text-sm bg-green-200 text-green-800 px-3 py-1 rounded-full">
                                {shot.type}
                              </span>
                            </div>
                            <button
                              onClick={() => copyToClipboard(shot.prompt, `${idx}-${shot.shotNumber}`)}
                              className="text-gray-500 hover:text-green-600 transition-colors"
                              title="Copy prompt"
                            >
                              {copiedIndex === `${idx}-${shot.shotNumber}` ? (
                                <Check className="w-5 h-5 text-green-600" />
                              ) : (
                                <Copy className="w-5 h-5" />
                              )}
                            </button>
                          </div>
                          <p className="text-gray-700 mb-2">{shot.description}</p>
                          <div className="mt-2 p-3 bg-white rounded-lg">
                            <p className="text-xs font-semibold text-gray-500 mb-1">AI PROMPT:</p>
                            <p className="text-sm text-gray-800 font-mono">{shot.prompt}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-purple-800 mb-4">📚 कैसे काम करता है:</h3>
          <div className="space-y-3 text-gray-700">
            <div className="flex gap-3">
              <span className="font-bold text-purple-600">1.</span>
              <p><strong>Main Scene:</strong> अपना पूरा लंबा scene ऊपर लिखें</p>
            </div>
            <div className="flex gap-3">
              <span className="font-bold text-purple-600">2.</span>
              <p><strong>Scene Parts:</strong> Scene को 2-3 छोटे parts में तोड़ा जाएगा (हर part को "Scene Part" कहेंगे)</p>
            </div>
            <div className="flex gap-3">
              <span className="font-bold text-purple-600">3.</span>
              <p><strong>Context:</strong> हर part के साथ पिछले और अगले part का context दिया जाएगा ताकि AI को याद रहे</p>
            </div>
            <div className="flex gap-3">
              <span className="font-bold text-purple-600">4.</span>
              <p><strong>Shots:</strong> हर Scene Part के लिए अलग-अलग shots generate करें (Wide Shot, Close-Up, etc.)</p>
            </div>
            <div className="flex gap-3">
              <span className="font-bold text-purple-600">5.</span>
              <p><strong>Prompts:</strong> हर shot का AI prompt context के साथ तैयार है - copy करके अपने AI tool में use करें</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
