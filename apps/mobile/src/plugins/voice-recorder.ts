import { Capacitor } from '@capacitor/core'

export interface VoiceRecorderResult {
  value: string
  duration: number
}

export interface VoiceRecorderOptions {
  language?: string
  maxDuration?: number
  onPartialResult?: (text: string) => void
  onFinalResult?: (text: string) => void
  onError?: (error: Error) => void
}

class VoiceRecorder {
  private recognition: SpeechRecognition | null = null
  private isRecording = false
  private options: VoiceRecorderOptions = {}
  private audioChunks: Blob[] = []
  private mediaRecorder: MediaRecorder | null = null
  private startTime = 0

  async requestPermissions(): Promise<boolean> {
    if (Capacitor.isNativePlatform()) {
      // For Capacitor 6, microphone permissions are handled via the core plugin
      // or we use the Web API fallback which works in WebView
      try {
        // Check if we can access microphone via Web API in WebView
        await navigator.mediaDevices.getUserMedia({ audio: true })
        return true
      } catch {
        return false
      }
    }
    // Web fallback
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true })
      return true
    } catch {
      return false
    }
  }

  async startRecording(options: VoiceRecorderOptions = {}): Promise<void> {
    this.options = options
    this.isRecording = true
    this.startTime = Date.now()

    // Try native microphone first
    if (Capacitor.isNativePlatform()) {
      try {
        // Note: Capacitor Microphone plugin records audio files, not speech-to-text
        // For speech recognition, we use Web Speech API which works in Capacitor WebView
        // Native speech recognition would require a custom plugin
      } catch {
        // Fall through to Web Speech API
      }
    }

    // Web Speech API (works in Capacitor WebView on iOS 14.5+ / Android)
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      this.recognition = new SpeechRecognition()
      this.recognition.lang = options.language || 'ru-RU'
      this.recognition.continuous = true
      this.recognition.interimResults = true
      this.recognition.maxAlternatives = 1

      this.recognition.onresult = (event: SpeechRecognitionEvent) => {
        let interimTranscript = ''
        let finalTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            interimTranscript += transcript
          }
        }

        if (interimTranscript && this.options.onPartialResult) {
          this.options.onPartialResult(interimTranscript)
        }
        if (finalTranscript && this.options.onFinalResult) {
          this.options.onFinalResult(finalTranscript)
        }
      }

      this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        if (this.options.onError) {
          this.options.onError(new Error(event.error))
        }
      }

      this.recognition.onend = () => {
        if (this.isRecording && this.options.maxDuration && Date.now() - this.startTime >= this.options.maxDuration) {
          this.stopRecording()
        }
      }

      this.recognition.start()
    } else {
      throw new Error('Speech recognition not supported in this environment')
    }

    // Also record audio for potential later use
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      this.mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      this.audioChunks = []

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data)
        }
      }

      this.mediaRecorder.start(1000) // Collect chunks every second
    } catch {
      // Audio recording failed, but speech recognition might still work
      console.warn('Audio recording not available, speech recognition only')
    }
  }

  async stopRecording(): Promise<VoiceRecorderResult> {
    this.isRecording = false

    let finalText = ''

    if (this.recognition) {
      this.recognition.stop()
      this.recognition = null
    }

    // Get recorded audio blob
    let audioBlob: Blob | null = null
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      await new Promise<void>((resolve) => {
        if (!this.mediaRecorder) return resolve()
        this.mediaRecorder.onstop = () => {
          audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' })
          this.mediaRecorder = null
          resolve()
        }
        this.mediaRecorder!.stop()
      })
    }

    // If we have final transcript from speech recognition, use it
    // Otherwise return empty (the onFinalResult callback would have been called)
    return {
      value: finalText,
      duration: Math.floor((Date.now() - this.startTime) / 1000),
    }
  }

  async getAudioBlob(): Promise<Blob | null> {
    if (this.audioChunks.length === 0) return null
    return new Blob(this.audioChunks, { type: 'audio/webm' })
  }

  isActive(): boolean {
    return this.isRecording
  }
}

// Singleton instance
export const voiceRecorder = new VoiceRecorder()

// React hook for easy usage
export function useVoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<Error | null>(null)

  const start = async (options: VoiceRecorderOptions = {}) => {
    setError(null)
    setTranscript('')
    setIsRecording(true)

    try {
      await voiceRecorder.startRecording({
        ...options,
        onPartialResult: (text) => setTranscript(text),
        onFinalResult: (text) => setTranscript(text),
        onError: (err) => {
          setError(err)
          setIsRecording(false)
        },
      })
    } catch (err) {
      setError(err as Error)
      setIsRecording(false)
    }
  }

  const stop = async () => {
    const result = await voiceRecorder.stopRecording()
    setIsRecording(false)
    return result
  }

  return {
    isRecording,
    transcript,
    error,
    start,
    stop,
    requestPermissions: voiceRecorder.requestPermissions.bind(voiceRecorder),
  }
}