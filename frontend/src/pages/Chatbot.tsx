import { useEffect, useRef, useState } from 'react'
import Layout from '../components/Layout'
import { sendChatMessage } from '../services/chat'
import { scanMedicalAudio } from '../services/medical_ai'

interface Message {
  role: 'user' | 'ai'
  text: string
  time: string
}

function nowLabel() {
  return new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true }) + ' IST'
}

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      text: 'Emergency protocol active. Please state the nature of your situation clearly. You can also record voice or coughing audio for AI Respiratory Analysis.',
      time: nowLabel(),
    },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text || sending) return

    setMessages((prev) => [...prev, { role: 'user', text, time: nowLabel() }])
    setInput('')
    setSending(true)

    try {
      const reply = await sendChatMessage(text)
      setMessages((prev) => [...prev, { role: 'ai', text: reply, time: nowLabel() }])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: "I'm having trouble responding right now. If this is an emergency, please call your local emergency services immediately.",
          time: nowLabel(),
        },
      ])
    } finally {
      setSending(false)
    }
  }

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorderRef.current = new MediaRecorder(stream)
      audioChunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        setMessages((prev) => [...prev, { role: 'user', text: '🎤 [Voice & Respiratory Recording Sent]', time: nowLabel() }])
        setSending(true)

        try {
          const res = await scanMedicalAudio(audioBlob)
          const replyText = `🎙️ AI Acoustic & Respiratory Evaluation:
• Cough Type: ${res.cough_classification}
• Suspected Etiology: ${res.suspected_etiology}
• Severity: ${res.severity_assessment}
• Wheezing: ${res.acoustic_markers.wheezing_detected ? 'Detected' : 'None'}
• Shortness of Breath: ${res.acoustic_markers.shortness_of_breath}
• Vocal Stress/Panic Level: ${res.vocal_emotion_stress.panic_level} (Pain Est: ${res.vocal_emotion_stress.pain_level_estimate})

Recommended Actions:
${res.recommended_actions.map((a) => `• ${a}`).join('\n')}`

          setMessages((prev) => [...prev, { role: 'ai', text: replyText, time: nowLabel() }])
        } catch {
          setMessages((prev) => [
            ...prev,
            {
              role: 'ai',
              text: 'Could not process audio recording. Please type your symptoms.',
              time: nowLabel(),
            },
          ])
        } finally {
          setSending(false)
        }
      }

      mediaRecorderRef.current.start()
      setIsRecording(true)
    } catch {
      alert('Microphone access denied or not available.')
    }
  }

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  return (
    <Layout fullBleed>
      <div className="h-full flex flex-col">
        <div className="w-full bg-error-container text-on-error-container border-b border-error px-4 md:px-8 py-2 flex items-center justify-center gap-2 z-20">
          <span className="material-symbols-outlined text-[18px]">warning</span>
          <span className="font-label-caps text-xs text-center">
            For life-threatening emergencies, always call local emergency services immediately.
          </span>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden px-4 md:px-8 py-4 max-w-4xl mx-auto w-full">
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto flex flex-col gap-6 p-4 rounded bg-surface-container-low border border-outline-variant shadow-inner mb-4"
          >
            {messages.map((m, i) =>
              m.role === 'ai' ? (
                <div key={i} className="flex items-start gap-3 w-full">
                  <div className="w-8 h-8 rounded bg-primary-container flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(0,245,255,0.4)]">
                    <span className="material-symbols-outlined text-on-primary-container text-[20px]">smart_toy</span>
                  </div>
                  <div className="flex flex-col gap-1 max-w-[80%]">
                    <div className="font-label-caps text-primary-fixed-dim flex items-center gap-2 text-xs">
                      LIFELINK AI
                      <span className="font-data-readout text-[10px] text-on-surface-variant">{m.time}</span>
                    </div>
                    <div className="bg-surface-container-highest border border-outline-variant rounded-r-lg rounded-bl-lg p-3 text-on-surface font-body-base whitespace-pre-line">
                      {m.text}
                    </div>
                  </div>
                </div>
              ) : (
                <div key={i} className="flex items-start gap-3 w-full justify-end">
                  <div className="flex flex-col gap-1 max-w-[80%] items-end">
                    <div className="font-label-caps text-on-surface-variant flex items-center gap-2 text-xs">
                      <span className="font-data-readout text-[10px] text-on-surface-variant">{m.time}</span>
                      USER
                    </div>
                    <div className="bg-[#1C2128] border border-outline-variant rounded-l-lg rounded-br-lg p-3 text-on-surface font-body-base whitespace-pre-line">
                      {m.text}
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded bg-surface-variant flex items-center justify-center shrink-0 border border-outline-variant">
                    <span className="material-symbols-outlined text-on-surface text-[20px]">person</span>
                  </div>
                </div>
              )
            )}

            {sending && (
              <div className="flex items-start gap-3 w-full">
                <div className="w-8 h-8 rounded bg-primary-container flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(0,245,255,0.4)]">
                  <span className="material-symbols-outlined text-on-primary-container text-[20px]">smart_toy</span>
                </div>
                <div className="font-data-readout text-on-surface-variant text-xs pt-2">Analyzing…</div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSend}
            className="w-full bg-surface-container-low border border-outline-variant rounded p-2 flex gap-2 shadow-[0_-4px_12px_rgba(0,0,0,0.5)]"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message or use voice button..."
              className="flex-1 bg-surface-container-lowest border border-outline-variant rounded px-4 py-2 text-on-surface font-body-base focus:outline-none focus:border-primary-fixed-dim focus:shadow-[inset_0_0_4px_rgba(0,220,229,0.3)] placeholder:text-on-surface-variant"
            />
            <button
              type="button"
              onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
              className={`p-2 rounded flex items-center justify-center transition-all ${
                isRecording ? 'bg-error text-white animate-pulse' : 'bg-surface-container-high border border-outline-variant text-primary-fixed-dim hover:bg-surface-bright'
              }`}
              title={isRecording ? 'Stop Recording' : 'Voice / Cough AI Recording'}
            >
              <span className="material-symbols-outlined text-[20px]">
                {isRecording ? 'stop_circle' : 'mic'}
              </span>
            </button>
            <button
              type="submit"
              disabled={sending}
              className="bg-primary-fixed-dim text-on-primary-fixed font-label-caps px-6 py-2 rounded font-bold hover:brightness-110 disabled:opacity-50 transition-all flex items-center gap-2 text-xs"
            >
              SEND
              <span className="material-symbols-outlined text-[18px]">send</span>
            </button>
          </form>
        </div>
      </div>
    </Layout>
  )
}