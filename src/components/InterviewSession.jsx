import React, { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Mic, MicOff, Volume2, Loader, MessageSquare, Send, Edit3, BookOpen, Languages, ArrowDown } from 'lucide-react'
import { getLLMSuggestion } from '../services/llmService'
import audioService from '../services/audioService'
import { translateWithCache } from '../services/translateService'

const InterviewSession = ({ config, onEnd }) => {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState('')
  const [suggestion, setSuggestion] = useState('')
  const [isLoadingSuggestion, setIsLoadingSuggestion] = useState(false)
  const [error, setError] = useState('')
  const [audioStream, setAudioStream] = useState(null)
  const [audioLevel, setAudioLevel] = useState(0)
  const [isAudioDetected, setIsAudioDetected] = useState(false)
  const [manualInput, setManualInput] = useState('')
  const [showManualInput, setShowManualInput] = useState(false)
  const [speechRecognitionAvailable, setSpeechRecognitionAvailable] = useState(true)
  const [interimTranscript, setInterimTranscript] = useState('') // For streaming display
  const [translations, setTranslations] = useState({}) // Store translations for each transcript entry
  const [isTranslating, setIsTranslating] = useState(false)
  const [hasNewContent, setHasNewContent] = useState(false) // Track if there's new content to scroll to
  
  const recognitionRef = useRef(null)
  const transcriptEndRef = useRef(null)
  const audioAnalyzerRef = useRef(null)

  useEffect(() => {
    initializeAudioCapture()
    return () => {
      cleanup()
    }
  }, [])

  useEffect(() => {
    // Don't auto-scroll, just mark that there's new content
    if (transcript.length > 0) {
      setHasNewContent(true)
    }
  }, [transcript])

  // Scroll to latest content manually
  const scrollToLatest = () => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    setHasNewContent(false)
  }

  const initializeAudioCapture = async () => {
    try {
      // Initialize speech recognition
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        setError('语音识别不支持此浏览器，请使用Chrome或Edge。')
        return
      }

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      const recognition = new SpeechRecognition()
      
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = config.language

      recognition.onstart = () => {
        setIsListening(true)
        setError('')
      }

      recognition.onresult = async (event) => {
        let finalTranscript = ''
        let interim = ''

        // Debug: Log recognition event details
        console.log(`🎤 Recognition Event - ResultIndex: ${event.resultIndex}, Total Results: ${event.results.length}`)

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          const confidence = event.results[i][0].confidence
          
          console.log(`   Result ${i}: "${transcript}" (Final: ${event.results[i].isFinal}, Confidence: ${confidence?.toFixed(3) || 'N/A'})`)
          
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            interim += transcript
          }
        }

        // Update interim transcript for streaming display
        setInterimTranscript(interim)

        if (finalTranscript) {
          console.log(`✅ Final transcript: "${finalTranscript.trim()}"`)
          setInterimTranscript('') // Clear interim when final is ready
          
          const entryId = Date.now()
          const newEntry = {
            id: entryId,
            text: finalTranscript.trim(),
            timestamp: new Date().toLocaleTimeString(),
            type: 'interviewer'
          }
          
          setTranscript(prev => [...prev, newEntry])
          setCurrentQuestion(finalTranscript.trim())
          
          // Translate the interviewer's speech to Chinese (async, non-blocking)
          translateInterviewerSpeech(entryId, finalTranscript.trim())
          
          await generateSuggestion(finalTranscript.trim())
        }
      }

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        if (event.error === 'no-speech') {
          setError('未检测到语音，请确保面试官正在说话。')
        } else if (event.error === 'not-allowed') {
          setError('音频权限被拒绝，请允许音频访问权限。')
        } else if (event.error === 'network') {
          // Network error - Google Speech API not accessible (common in China)
          console.log('语音识别网络错误，切换到手动输入模式')
          setSpeechRecognitionAvailable(false)
          setShowManualInput(true)
          setError('语音识别服务无法连接（需要访问Google服务器）。已切换到手动输入模式，请手动输入面试官的问题。')
        } else {
          setError(`错误: ${event.error}`)
        }
        setIsListening(false)
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current = recognition

      // Setup audio capture based on selected device
      try {
        let stream
        if (config.interviewerAudio === 'system') {
          // Use screen share to capture system audio
          console.log('使用屏幕共享捕获系统音频...')
          stream = await audioService.captureSystemAudio()
        } else {
          // Use specific audio input device (e.g., VoiceMeeter Out B1)
          console.log('使用指定设备捕获音频:', config.interviewerAudio)
          stream = await audioService.captureMicrophone(config.interviewerAudio)
        }
        
        setAudioStream(stream)
        
        // Start audio analysis for visual feedback
        audioAnalyzerRef.current = audioService.startAudioAnalysis(stream, (data) => {
          setAudioLevel(data.level)
          setIsAudioDetected(data.level > 5)
          
          if (data.level > 10) {
            console.log('Audio detected, level:', data.level)
          }
        })
        
        console.log('音频捕获初始化成功')
      } catch (error) {
        console.error('Failed to capture audio:', error)
        if (config.interviewerAudio === 'system') {
          setError('无法捕获系统音频。请确保允许屏幕共享权限。')
        } else {
          setError('无法捕获音频设备。请检查设备连接和权限设置。')
        }
      }
    } catch (error) {
      console.error('Failed to initialize audio capture:', error)
      setError('音频初始化失败：' + error.message)
    }
  }

  const cleanup = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    audioService.stopCapture()
  }

  // Translate interviewer's speech to Chinese
  const translateInterviewerSpeech = async (entryId, text) => {
    // Only translate if the text appears to be English
    const isEnglish = /^[a-zA-Z\s.,!?'"()-]+$/.test(text.trim())
    if (!isEnglish) {
      console.log('Text does not appear to be English, skipping translation')
      return
    }

    setIsTranslating(true)
    try {
      const translation = await translateWithCache(text)
      if (translation) {
        setTranslations(prev => ({
          ...prev,
          [entryId]: translation
        }))
      }
    } catch (error) {
      console.error('Translation error:', error)
    } finally {
      setIsTranslating(false)
    }
  }

  const generateSuggestion = async (question) => {
    setIsLoadingSuggestion(true)
    try {
      const response = await getLLMSuggestion(question, transcript, config.topic)
      setSuggestion(response)
      
      const suggestionEntry = {
        id: Date.now() + 1,
        text: response,
        timestamp: new Date().toLocaleTimeString(),
        type: 'suggestion'
      }
      setTranscript(prev => [...prev, suggestionEntry])
    } catch (error) {
      console.error('Error getting LLM suggestion:', error)
      setSuggestion('Failed to generate suggestion. Please check your API configuration.')
    } finally {
      setIsLoadingSuggestion(false)
    }
  }

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setError('Speech recognition not initialized.')
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
    } else {
      recognitionRef.current.start()
    }
  }

  // Handle manual question input
  const handleManualSubmit = async (e) => {
    e.preventDefault()
    if (!manualInput.trim()) return

    const question = manualInput.trim()
    setManualInput('')

    const newEntry = {
      id: Date.now(),
      text: question,
      timestamp: new Date().toLocaleTimeString(),
      type: 'interviewer'
    }
    
    setTranscript(prev => [...prev, newEntry])
    setCurrentQuestion(question)
    
    await generateSuggestion(question)
  }

  return (
    <div className="h-screen bg-gray-50 overflow-hidden">
      <div className="h-full flex flex-col">
        <div className="bg-white shadow-xl h-full flex flex-col">
          <div className="bg-gradient-to-r from-green-600 to-green-700 p-4 text-white flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={onEnd}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <div>
                  <h1 className="text-2xl font-bold">Interview in Progress</h1>
                  <p className="text-green-100 text-sm">AI is listening and providing real-time suggestions</p>
                  {config.topic && (
                    <div className="flex items-center gap-2 mt-1">
                      <BookOpen className="w-3 h-3 text-green-200" />
                      <span className="text-xs text-green-200">
                        主题: {config.topic.nameZh || config.topic.name}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${isListening ? 'bg-red-500' : 'bg-white/20'}`}>
                  {isListening ? (
                    <>
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      <span className="text-sm font-medium">Recording</span>
                    </>
                  ) : (
                    <span className="text-sm font-medium">Paused</span>
                  )}
                </div>
                
                {/* Audio Level Monitor */}
                <div className="flex items-center gap-2 px-3 py-2 bg-white/20 rounded-full">
                  <Volume2 className="w-4 h-4" />
                  <div className="flex items-center gap-1">
                    <div className="w-16 h-2 bg-white/30 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-100 ${
                          isAudioDetected ? 'bg-green-400' : 'bg-gray-400'
                        }`}
                        style={{ width: `${Math.min(audioLevel * 2, 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono min-w-[2rem]">
                      {Math.round(audioLevel)}
                    </span>
                  </div>
                </div>
                
                {!isAudioDetected && isListening && (
                  <div className="px-3 py-1 bg-yellow-500 text-yellow-900 rounded-full text-xs font-medium">
                    无音频信号
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 grid lg:grid-cols-3 gap-4 p-4 overflow-hidden">
            <div className="lg:col-span-2 flex flex-col min-h-0">
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-green-600" />
                    Conversation Transcript
                  </h2>
                  <button
                    onClick={toggleListening}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                      isListening
                        ? 'bg-red-500 hover:bg-red-600 text-white'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-4 h-4" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" />
                        Start
                      </>
                    )}
                  </button>
                </div>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {error}
                  </div>
                )}

                {/* Manual Input Section */}
                {(showManualInput || !speechRecognitionAvailable) && (
                  <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Edit3 className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-blue-800">手动输入面试问题</span>
                    </div>
                    <form onSubmit={handleManualSubmit} className="flex gap-2">
                      <input
                        type="text"
                        value={manualInput}
                        onChange={(e) => setManualInput(e.target.value)}
                        placeholder="输入面试官的问题，然后按回车获取AI建议..."
                        className="flex-1 px-4 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                      <button
                        type="submit"
                        disabled={!manualInput.trim() || isLoadingSuggestion}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        发送
                      </button>
                    </form>
                    <p className="text-xs text-blue-600 mt-2">
                      💡 由于语音识别服务无法连接，请手动输入面试官的问题来获取AI建议
                    </p>
                  </div>
                )}

                {/* Toggle manual input button */}
                {speechRecognitionAvailable && (
                  <div className="mb-4 flex justify-end">
                    <button
                      onClick={() => setShowManualInput(!showManualInput)}
                      className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" />
                      {showManualInput ? '隐藏手动输入' : '手动输入问题'}
                    </button>
                  </div>
                )}

                <div className="space-y-3 flex-1 overflow-y-auto relative min-h-[300px]" style={{maxHeight: 'calc(100vh - 350px)'}}>
                  {transcript.length === 0 && !interimTranscript ? (
                    <div className="text-center py-12 text-gray-400">
                      <Mic className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Click "Start" to begin listening...</p>
                    </div>
                  ) : (
                    <>
                      {transcript.map((entry) => (
                        <div
                          key={entry.id}
                          className={`p-4 rounded-lg ${
                            entry.type === 'interviewer'
                              ? 'bg-blue-50 border border-blue-200'
                              : 'bg-green-50 border border-green-200'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <span className={`text-xs font-semibold ${
                              entry.type === 'interviewer' ? 'text-blue-700' : 'text-green-700'
                            }`}>
                              {entry.type === 'interviewer' ? '🎤 Interviewer' : '💡 AI Suggestion'}
                            </span>
                            <span className="text-xs text-gray-500">{entry.timestamp}</span>
                          </div>
                          <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">{entry.text}</p>
                          
                          {/* Show translation for interviewer entries */}
                          {entry.type === 'interviewer' && translations[entry.id] && (
                            <div className="mt-2 pt-2 border-t border-blue-200">
                              <div className="flex items-center gap-1 text-xs text-blue-600 mb-1">
                                <Languages className="w-3 h-3" />
                                <span>中文翻译:</span>
                              </div>
                              <p className="text-gray-700 text-sm">{translations[entry.id]}</p>
                            </div>
                          )}
                          {entry.type === 'interviewer' && !translations[entry.id] && isTranslating && (
                            <div className="mt-2 pt-2 border-t border-blue-200">
                              <div className="flex items-center gap-1 text-xs text-blue-400">
                                <Loader className="w-3 h-3 animate-spin" />
                                <span>翻译中...</span>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                      
                      {/* Streaming interim transcript */}
                      {interimTranscript && (
                        <div className="p-4 rounded-lg bg-blue-50 border border-blue-300 border-dashed animate-pulse">
                          <div className="flex items-start justify-between mb-2">
                            <span className="text-xs font-semibold text-blue-700">
                              🎤 正在识别... / Listening...
                            </span>
                          </div>
                          <p className="text-gray-600 text-sm leading-relaxed italic">{interimTranscript}</p>
                        </div>
                      )}
                    </>
                  )}
                  <div ref={transcriptEndRef} />
                  
                  {/* Scroll to latest button - inside scroll area */}
                  {hasNewContent && transcript.length > 0 && (
                    <div className="sticky bottom-2 left-0 right-0 flex justify-center">
                      <button
                        onClick={scrollToLatest}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full text-sm hover:bg-blue-700 transition-colors shadow-lg animate-bounce"
                      >
                        <ArrowDown className="w-4 h-4" />
                        滚动到最新内容
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col space-y-3 min-h-0">
              <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-4 border border-green-200 flex-shrink-0">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Volume2 className="w-5 h-5 text-green-600" />
                  Current Question
                </h3>
                {currentQuestion ? (
                  <p className="text-gray-700 text-sm leading-relaxed bg-white p-3 rounded-lg">
                    {currentQuestion}
                  </p>
                ) : (
                  <p className="text-gray-400 text-sm italic">Waiting for question...</p>
                )}
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200 flex-1 flex flex-col min-h-0">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-green-600" />
                  AI Suggestion
                </h3>
                {isLoadingSuggestion ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader className="w-6 h-6 text-green-600 animate-spin" />
                  </div>
                ) : suggestion ? (
                  <div className="text-gray-700 text-sm leading-relaxed bg-white p-3 rounded-lg flex-1 overflow-y-auto">
                    <div className="whitespace-pre-wrap">{suggestion}</div>
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm italic">AI will provide suggestions when questions are detected...</p>
                )}
              </div>

              <div className="bg-yellow-50 rounded-xl p-3 border border-yellow-200 flex-shrink-0">
                <h4 className="text-sm font-semibold text-yellow-800 mb-2">💡 Tips</h4>
                <ul className="text-xs text-yellow-700 space-y-1">
                  <li>• Speak clearly and at a moderate pace</li>
                  <li>• Use suggestions as reference, not verbatim</li>
                  <li>• Personalize answers with your experience</li>
                  <li>• Stay calm and confident</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InterviewSession
