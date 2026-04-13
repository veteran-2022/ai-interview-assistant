import React, { useState } from 'react'
import { AlertTriangle, Headphones, Speaker, Download, ExternalLink } from 'lucide-react'

const AudioTroubleshoot = ({ onClose }) => {
  const [selectedSolution, setSelectedSolution] = useState('speaker')

  const solutions = {
    speaker: {
      title: '方案1：使用扬声器（推荐）',
      difficulty: '简单',
      time: '立即',
      steps: [
        '断开耳机连接',
        '切换到电脑扬声器',
        '适当调低音量（避免影响他人）',
        '在程序中选择"系统音频"',
        '点击测试按钮验证'
      ],
      pros: ['无需额外软件', '100%有效', '立即可用'],
      cons: ['可能影响他人', '音质稍差']
    },
    vbcable: {
      title: '方案2：VB-Cable虚拟音频线缆',
      difficulty: '中等',
      time: '5-10分钟',
      steps: [
        '下载VB-Cable软件（免费）',
        '安装并重启电脑',
        '设置Windows音频输出到"CABLE Input"',
        '配置音频监听到耳机',
        '程序中选择"CABLE Output"设备'
      ],
      pros: ['可继续使用耳机', '音质好', '专业方案'],
      cons: ['需要安装软件', '配置稍复杂']
    },
    stereoMix: {
      title: '方案3：Windows立体声混音',
      difficulty: '中等',
      time: '2-3分钟',
      steps: [
        '右键音量图标 → 声音设置',
        '录制选项卡 → 显示已禁用设备',
        '启用"立体声混音"',
        '设为默认录制设备',
        '程序中选择立体声混音设备'
      ],
      pros: ['无需额外软件', '系统内置功能'],
      cons: ['部分电脑不支持', '可能有延迟']
    }
  }

  const currentSolution = solutions[selectedSolution]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8" />
              <div>
                <h2 className="text-2xl font-bold">音频捕获问题解决方案</h2>
                <p className="text-orange-100">Web浏览器无法直接捕获耳机音频，请选择解决方案</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {Object.entries(solutions).map(([key, solution]) => (
              <button
                key={key}
                onClick={() => setSelectedSolution(key)}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  selectedSolution === key
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {key === 'speaker' && <Speaker className="w-5 h-5 text-blue-600" />}
                  {key === 'vbcable' && <Headphones className="w-5 h-5 text-green-600" />}
                  {key === 'stereoMix' && <Download className="w-5 h-5 text-purple-600" />}
                  <span className="font-semibold text-sm">{solution.title}</span>
                </div>
                <div className="space-y-1 text-xs text-gray-600">
                  <div>难度：{solution.difficulty}</div>
                  <div>时间：{solution.time}</div>
                </div>
              </button>
            ))}
          </div>

          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              {selectedSolution === 'speaker' && <Speaker className="w-6 h-6 text-blue-600" />}
              {selectedSolution === 'vbcable' && <Headphones className="w-6 h-6 text-green-600" />}
              {selectedSolution === 'stereoMix' && <Download className="w-6 h-6 text-purple-600" />}
              {currentSolution.title}
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3 text-gray-800">操作步骤：</h4>
                <ol className="space-y-2">
                  {currentSolution.steps.map((step, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white text-sm rounded-full flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span className="text-sm text-gray-700">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2 text-green-700">优点：</h4>
                  <ul className="space-y-1">
                    {currentSolution.pros.map((pro, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
                        <span className="text-green-500">✓</span>
                        {pro}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 text-orange-700">缺点：</h4>
                  <ul className="space-y-1">
                    {currentSolution.cons.map((con, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
                        <span className="text-orange-500">⚠</span>
                        {con}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {selectedSolution === 'vbcable' && (
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h5 className="font-semibold mb-2 flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  VB-Cable下载链接
                </h5>
                <a
                  href="https://vb-audio.com/Cable/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm"
                >
                  <ExternalLink className="w-4 h-4" />
                  https://vb-audio.com/Cable/
                </a>
                <p className="text-xs text-gray-600 mt-2">
                  下载免费版本即可，安装后需要重启电脑
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-semibold mb-2 text-yellow-800">💡 测试建议</h4>
            <p className="text-sm text-yellow-700">
              配置完成后，请先播放一段音频（如音乐或视频）来测试音频捕获是否正常工作，
              然后再进行实际面试。建议在面试前一天完成配置和测试。
            </p>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              我知道了
            </button>
            <button
              onClick={() => {
                window.open('/AUDIO_SOLUTIONS.md', '_blank')
                onClose()
              }}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              查看详细文档
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AudioTroubleshoot
