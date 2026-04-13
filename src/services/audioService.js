// Audio capture service for interview assistant
// Handles both system audio (interviewer from meeting software) and microphone (user)

class AudioCaptureService {
  constructor() {
    this.systemAudioStream = null
    this.microphoneStream = null
    this.audioContext = null
    this.isCapturing = false
  }

  // Get available audio devices including system audio
  async getAudioDevices() {
    try {
      // Request permissions first
      await navigator.mediaDevices.getUserMedia({ audio: true })
      
      const devices = await navigator.mediaDevices.enumerateDevices()
      const audioInputs = devices.filter(device => device.kind === 'audioinput')
      const audioOutputs = devices.filter(device => device.kind === 'audiooutput')
      
      return {
        inputs: audioInputs,
        outputs: audioOutputs
      }
    } catch (error) {
      console.error('Error getting audio devices:', error)
      throw new Error('无法获取音频设备，请允许麦克风权限')
    }
  }

  // Capture system audio (for interviewer's voice from meeting software)
  async captureSystemAudio() {
    try {
      // Method 1: Try to capture application audio via screen share
      console.log('尝试通过屏幕共享捕获应用音频...')
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true, // 需要视频才能获得音频
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          suppressLocalAudioPlayback: false
        }
      })

      // 检查是否包含音频轨道
      const audioTracks = stream.getAudioTracks()
      if (audioTracks.length === 0) {
        // 停止视频轨道，因为我们只需要音频
        stream.getVideoTracks().forEach(track => track.stop())
        throw new Error('屏幕共享未包含音频，请重新选择并确保勾选"共享音频"')
      }

      // 停止视频轨道，只保留音频
      stream.getVideoTracks().forEach(track => track.stop())
      
      console.log('成功捕获到系统音频，音频轨道数量:', audioTracks.length)
      this.systemAudioStream = stream
      return stream
    } catch (error) {
      console.error('屏幕共享音频捕获失败:', error)
      
      // Method 2: Fallback to microphone with instructions
      try {
        console.log('回退到麦克风捕获模式...')
        const fallbackStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false, // 关闭回声消除以捕获扬声器声音
            noiseSuppression: false,
            autoGainControl: false
          }
        })
        
        this.systemAudioStream = fallbackStream
        console.log('已切换到麦克风模式，请调整音频设置')
        return fallbackStream
      } catch (fallbackError) {
        console.error('麦克风捕获也失败:', fallbackError)
        throw new Error('无法捕获音频。请尝试以下解决方案：\n1. 重新允许屏幕共享并勾选"共享音频"\n2. 使用扬声器而非耳机\n3. 安装虚拟音频线缆软件')
      }
    }
  }

  // Capture microphone or virtual audio device (e.g., VoiceMeeter Out B1)
  async captureMicrophone(deviceId = null) {
    try {
      console.log('尝试捕获音频设备:', deviceId)
      
      // For virtual audio devices like VoiceMeeter, disable audio processing
      const constraints = {
        audio: deviceId ? 
          { 
            deviceId: { exact: deviceId },
            // Disable audio processing for virtual devices to get clean audio
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          } : 
          {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
      }

      console.log('音频约束:', JSON.stringify(constraints))
      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      
      // Log audio tracks info
      const audioTracks = stream.getAudioTracks()
      console.log('成功获取音频流，轨道数量:', audioTracks.length)
      audioTracks.forEach((track, index) => {
        console.log(`轨道 ${index}:`, track.label, track.readyState)
      })
      
      this.microphoneStream = stream
      return stream
    } catch (error) {
      console.error('Error capturing microphone:', error)
      
      // Try fallback without exact device constraint
      if (deviceId) {
        console.log('尝试使用非精确匹配...')
        try {
          const fallbackConstraints = {
            audio: {
              deviceId: deviceId,
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false
            }
          }
          const stream = await navigator.mediaDevices.getUserMedia(fallbackConstraints)
          this.microphoneStream = stream
          console.log('使用非精确匹配成功获取音频流')
          return stream
        } catch (fallbackError) {
          console.error('Fallback also failed:', fallbackError)
        }
      }
      
      throw new Error('无法捕获音频设备: ' + error.message)
    }
  }

  // Start audio analysis for speech recognition
  startAudioAnalysis(stream, onAudioData) {
    if (!stream) return null

    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
      const source = this.audioContext.createMediaStreamSource(stream)
      const analyser = this.audioContext.createAnalyser()
      
      analyser.fftSize = 2048
      analyser.smoothingTimeConstant = 0.8
      
      source.connect(analyser)
      
      const bufferLength = analyser.frequencyBinCount
      const dataArray = new Uint8Array(bufferLength)
      
      const analyze = () => {
        if (!this.isCapturing) return
        
        analyser.getByteFrequencyData(dataArray)
        
        // Calculate audio level
        const average = dataArray.reduce((a, b) => a + b) / bufferLength
        
        if (onAudioData) {
          onAudioData({
            level: average,
            data: dataArray
          })
        }
        
        requestAnimationFrame(analyze)
      }
      
      this.isCapturing = true
      analyze()
      
      return { analyser, source }
    } catch (error) {
      console.error('Error starting audio analysis:', error)
      return null
    }
  }

  // Stop all audio capture
  stopCapture() {
    this.isCapturing = false
    
    if (this.systemAudioStream) {
      this.systemAudioStream.getTracks().forEach(track => track.stop())
      this.systemAudioStream = null
    }
    
    if (this.microphoneStream) {
      this.microphoneStream.getTracks().forEach(track => track.stop())
      this.microphoneStream = null
    }
    
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
  }

  // Test audio device
  async testAudioDevice(deviceId, duration = 3000) {
    let testStream = null
    
    try {
      if (deviceId === 'system') {
        testStream = await this.captureSystemAudio()
      } else {
        testStream = await this.captureMicrophone(deviceId)
      }
      
      const analysis = this.startAudioAnalysis(testStream, (data) => {
        console.log('Audio level:', data.level)
      })
      
      return new Promise((resolve) => {
        setTimeout(() => {
          if (testStream) {
            testStream.getTracks().forEach(track => track.stop())
          }
          this.isCapturing = false
          resolve(true)
        }, duration)
      })
    } catch (error) {
      console.error('Audio test failed:', error)
      throw error
    }
  }
}

export default new AudioCaptureService()
