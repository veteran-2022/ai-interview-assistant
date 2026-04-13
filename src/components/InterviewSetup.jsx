import React, { useState, useEffect } from 'react'
import { Mic, Headphones, Play, CheckCircle, Monitor, HelpCircle, BookOpen, Plus } from 'lucide-react'
import audioService from '../services/audioService'
import AudioTroubleshoot from './AudioTroubleshoot'
import { interviewTopics, createCustomTopic } from '../data/interviewTopics'

const InterviewSetup = ({ onStart }) => {
  const [language, setLanguage] = useState('en-US')
  const [interviewerAudio, setInterviewerAudio] = useState('')
  const [yourAudio, setYourAudio] = useState('')
  const [audioDevices, setAudioDevices] = useState([])
  const [testMode, setTestMode] = useState(false)
  const [isTestingAudio, setIsTestingAudio] = useState(false)
  const [showTroubleshoot, setShowTroubleshoot] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState(interviewTopics[0])
  const [showCustomTopic, setShowCustomTopic] = useState(false)
  const [customTopicName, setCustomTopicName] = useState('')
  const [customTopicDesc, setCustomTopicDesc] = useState('')
  const [customTopicKeywords, setCustomTopicKeywords] = useState('')

  useEffect(() => {
    getAudioDevices()
  }, [])

  const getAudioDevices = async () => {
    try {
      const devices = await audioService.getAudioDevices()
      
      // Add system audio option for interviewer
      const systemAudioOption = {
        deviceId: 'system',
        label: '系统音频 (会议软件声音)',
        kind: 'audioinput'
      }
      
      const allInputs = [systemAudioOption, ...devices.inputs]
      setAudioDevices(allInputs)
      
      // Default: system audio for interviewer, first mic for user
      if (!interviewerAudio) {
        setInterviewerAudio('system')
      }
      if (devices.inputs.length > 0 && !yourAudio) {
        setYourAudio(devices.inputs[0].deviceId)
      }
    } catch (error) {
      console.error('Error getting audio devices:', error)
      alert('请允许麦克风权限以使用此应用程序。')
    }
  }

  const handleTestAudio = async (deviceId) => {
    if (!deviceId) return
    
    setIsTestingAudio(true)
    try {
      await audioService.testAudioDevice(deviceId, 3000)
      setIsTestingAudio(false)
      alert('音频测试完成！请检查控制台查看音频电平。')
    } catch (error) {
      console.error('Error testing audio:', error)
      setIsTestingAudio(false)
      if (deviceId === 'system') {
        alert('系统音频测试失败。请确保：\n1. 允许屏幕共享权限\n2. 会议软件正在播放声音\n3. 使用Chrome或Edge浏览器')
      } else {
        alert('麦克风测试失败，请检查设备连接。')
      }
    }
  }

  const handleStartInterview = () => {
    if (!interviewerAudio || !yourAudio) {
      alert('Please select audio devices before starting.')
      return
    }

    onStart({
      language,
      interviewerAudio,
      yourAudio,
      testMode,
      topic: selectedTopic
    })
  }

  const handleCreateCustomTopic = () => {
    if (!customTopicName.trim()) {
      alert('请输入主题名称')
      return
    }
    const keywords = customTopicKeywords.split(',').map(k => k.trim()).filter(k => k)
    const newTopic = createCustomTopic(customTopicName, customTopicDesc, keywords)
    setSelectedTopic(newTopic)
    setShowCustomTopic(false)
    setCustomTopicName('')
    setCustomTopicDesc('')
    setCustomTopicKeywords('')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-green-700 p-8 text-white">
            <h1 className="text-3xl font-bold mb-2">AI Interview Assistant</h1>
            <p className="text-green-100">Real-time speech recognition and intelligent response suggestions</p>
          </div>

          <div className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="bg-green-50 rounded-xl p-6 border border-green-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                      <Mic className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-800">Formal Interview</h2>
                  </div>
                  <p className="text-gray-600 text-sm mb-4">
                    Start formal interview mode. AI will provide real-time suggestions and answer frameworks based on interview questions.
                  </p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Record audio test</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Open interview mode</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Interview Language
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="en-US">English</option>
                      <option value="zh-CN">Chinese</option>
                      <option value="ja-JP">Japanese</option>
                      <option value="ko-KR">Korean</option>
                    </select>
                  </div>

                  {/* Topic Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-purple-600" />
                        面试主题 / Interview Topic
                      </div>
                    </label>
                    <select
                      value={selectedTopic?.id || ''}
                      onChange={(e) => {
                        const topic = interviewTopics.find(t => t.id === e.target.value)
                        if (topic) setSelectedTopic(topic)
                      }}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      {interviewTopics.map((topic) => (
                        <option key={topic.id} value={topic.id}>
                          {topic.nameZh} / {topic.name}
                        </option>
                      ))}
                    </select>
                    {selectedTopic && (
                      <div className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded-lg text-sm text-purple-700">
                        <strong>主题描述:</strong> {selectedTopic.description}
                        <br />
                        <strong>关键词:</strong> {selectedTopic.keywords?.join(', ')}
                      </div>
                    )}
                    <button
                      onClick={() => setShowCustomTopic(!showCustomTopic)}
                      className="mt-2 text-sm text-purple-600 hover:text-purple-800 flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      {showCustomTopic ? '取消自定义' : '自定义主题'}
                    </button>
                    
                    {showCustomTopic && (
                      <div className="mt-3 p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-3">
                        <input
                          type="text"
                          value={customTopicName}
                          onChange={(e) => setCustomTopicName(e.target.value)}
                          placeholder="主题名称 (如: 法律与网络暴力)"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <textarea
                          value={customTopicDesc}
                          onChange={(e) => setCustomTopicDesc(e.target.value)}
                          placeholder="主题描述 (如: 讨论法律如何惩罚网络暴力行为)"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          rows={2}
                        />
                        <input
                          type="text"
                          value={customTopicKeywords}
                          onChange={(e) => setCustomTopicKeywords(e.target.value)}
                          placeholder="关键词 (用逗号分隔，如: 网络暴力, 法律惩罚, 隐私保护)"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <button
                          onClick={handleCreateCustomTopic}
                          className="w-full py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700"
                        >
                          创建自定义主题
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Interview Mode
                    </label>
                    <select
                      value={testMode ? 'test' : 'formal'}
                      onChange={(e) => setTestMode(e.target.value === 'test')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="formal">Formal Interview</option>
                      <option value="test">Test Mode</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-blue-600" />
                      面试官音频来源 (推荐：系统音频)
                    </div>
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={interviewerAudio}
                      onChange={(e) => setInterviewerAudio(e.target.value)}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="">选择音频源</option>
                      {audioDevices.map((device) => (
                        <option key={device.deviceId} value={device.deviceId}>
                          {device.deviceId === 'system' ? 
                            '🔊 ' + device.label : 
                            '🎤 ' + (device.label || `麦克风 ${device.deviceId.slice(0, 8)}`)
                          }
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleTestAudio(interviewerAudio)}
                      disabled={!interviewerAudio || isTestingAudio}
                      className="px-4 py-3 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isTestingAudio ? '测试中...' : '测试'}
                    </button>
                  </div>
                  {interviewerAudio === 'system' && (
                    <div className="mt-2 space-y-2">
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                        💡 系统音频模式：将捕获来自钉钉、腾讯会议等软件的面试官声音。测试时需要允许屏幕共享权限。
                      </div>
                      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">
                        <div className="flex items-start justify-between">
                          <div>
                            ⚠️ <strong>重要提示</strong>：如果你使用耳机，Web浏览器无法直接捕获耳机音频。<br/>
                            <strong>解决方案</strong>：
                            <br/>• 临时方案：改用扬声器（调低音量）
                            <br/>• 长期方案：安装VB-Cable虚拟音频线缆
                          </div>
                          <button
                            onClick={() => setShowTroubleshoot(true)}
                            className="flex-shrink-0 ml-2 p-1 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100 rounded transition-colors"
                            title="查看详细解决方案"
                          >
                            <HelpCircle className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Mic className="w-4 h-4 text-green-600" />
                      你的麦克风 (可选)
                    </div>
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={yourAudio}
                      onChange={(e) => setYourAudio(e.target.value)}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="">选择麦克风设备</option>
                      {audioDevices.filter(device => device.deviceId !== 'system').map((device) => (
                        <option key={device.deviceId} value={device.deviceId}>
                          🎤 {device.label || `麦克风 ${device.deviceId.slice(0, 8)}`}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleTestAudio(yourAudio)}
                      disabled={!yourAudio || isTestingAudio}
                      className="px-4 py-3 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isTestingAudio ? '测试中...' : '测试'}
                    </button>
                  </div>
                  <div className="mt-2 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
                    💡 此设备用于监控你的回答音量，可选配置。主要功能是识别面试官的问题。
                  </div>
                </div>

                <button
                  onClick={handleStartInterview}
                  className="w-full py-4 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                >
                  <Play className="w-5 h-5" />
                  Start Interview
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {showTroubleshoot && (
        <AudioTroubleshoot onClose={() => setShowTroubleshoot(false)} />
      )}
    </div>
  )
}

export default InterviewSetup
