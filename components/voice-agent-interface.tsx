"use client"

import React, { useState, useRef, useCallback, useEffect } from "react"
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai"
import type { LiveSession } from "@google/genai"
import { decode, decodeAudioData, createBlob } from "@/lib/audio-utils"
import { Mic, Square, Loader2, X, Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface VoiceAgentInterfaceProps {
  apiKey: string
  systemInstruction: string
  courseTitle: string
}

enum AgentStatus {
  Idle = "Idle",
  Listening = "Listening...",
  Thinking = "Thinking...",
  Speaking = "Speaking...",
  Error = "Error",
}

export function VoiceAgentInterface({ apiKey, systemInstruction, courseTitle }: VoiceAgentInterfaceProps) {
  const [isSessionActive, setIsSessionActive] = useState(false)
  const [agentStatus, setAgentStatus] = useState<AgentStatus>(AgentStatus.Idle)
  const [volume, setVolume] = useState(0)

  const sessionRef = useRef<LiveSession | null>(null)
  const micStreamRef = useRef<MediaStream | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null)
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null)

  const outputAudioContextRef = useRef<AudioContext | null>(null)
  const nextStartTimeRef = useRef(0)

  const stopConversation = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close()
      sessionRef.current = null
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop())
      micStreamRef.current = null
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect()
      scriptProcessorRef.current = null
    }
    if (mediaStreamSourceRef.current) {
      mediaStreamSourceRef.current.disconnect()
      mediaStreamSourceRef.current = null
    }
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close()
    }
    if (outputAudioContextRef.current && outputAudioContextRef.current.state !== "closed") {
      outputAudioContextRef.current.close()
    }

    setIsSessionActive(false)
    setAgentStatus(AgentStatus.Idle)
    nextStartTimeRef.current = 0
  }, [])

  useEffect(() => {
    return () => {
      stopConversation()
    }
  }, [stopConversation])

  const startConversation = async () => {
    try {
      setAgentStatus(AgentStatus.Listening)
      setIsSessionActive(true)

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      micStreamRef.current = stream

      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 })
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 })
      nextStartTimeRef.current = 0

      const ai = new GoogleGenAI({ apiKey })
      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: { parts: [{ text: systemInstruction }] },
        },
        callbacks: {
          onopen: () => {
            if (!audioContextRef.current || !stream) return

            const source = audioContextRef.current.createMediaStreamSource(stream)
            mediaStreamSourceRef.current = source
            const scriptProcessor = audioContextRef.current.createScriptProcessor(4096, 1, 1)
            scriptProcessorRef.current = scriptProcessor

            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0)
              
              // Simple volume calculation for visualization
              let sum = 0
              for (let i = 0; i < inputData.length; i++) {
                sum += inputData[i] * inputData[i]
              }
              const rms = Math.sqrt(sum / inputData.length)
              setVolume(Math.min(rms * 10, 1)) // Scale up a bit

              const pcmBlob = createBlob(inputData)
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob })
              })
            }
            source.connect(scriptProcessor)
            scriptProcessor.connect(audioContextRef.current.destination)
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              if (message.serverContent.inputTranscription.isFinal) {
                setAgentStatus(AgentStatus.Thinking)
              } else {
                setAgentStatus(AgentStatus.Listening)
              }
            }

            if (message.serverContent?.turnComplete) {
              setAgentStatus(AgentStatus.Listening)
            }

            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data
            if (audioData && outputAudioContextRef.current) {
              try {
                setAgentStatus(AgentStatus.Speaking)
                const decodedAudio = decode(audioData)
                const audioBuffer = await decodeAudioData(decodedAudio, outputAudioContextRef.current, 24000, 1)

                const currentTime = outputAudioContextRef.current.currentTime
                const startTime = Math.max(currentTime, nextStartTimeRef.current)

                const source = outputAudioContextRef.current.createBufferSource()
                source.buffer = audioBuffer
                source.connect(outputAudioContextRef.current.destination)
                source.start(startTime)

                nextStartTimeRef.current = startTime + audioBuffer.duration
              } catch (audioError) {
                console.error("Error processing audio chunk:", audioError)
              }
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error("Session error:", e)
            setAgentStatus(AgentStatus.Error)
            stopConversation()
          },
          onclose: (e: CloseEvent) => {
            stopConversation()
          },
        },
      })

      sessionRef.current = await sessionPromise
    } catch (error) {
      console.error("Failed to start conversation:", error)
      setAgentStatus(AgentStatus.Error)
      setIsSessionActive(false)
    }
  }

  const handleToggleSession = () => {
    if (isSessionActive) {
      stopConversation()
    } else {
      startConversation()
    }
  }

  const getStatusColor = () => {
    switch (agentStatus) {
      case AgentStatus.Listening:
        return "text-green-400"
      case AgentStatus.Thinking:
        return "text-yellow-400"
      case AgentStatus.Speaking:
        return "text-blue-400"
      case AgentStatus.Error:
        return "text-red-500"
      default:
        return "text-muted-foreground"
    }
  }

  return (
    <div className="flex flex-col h-full w-full items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Ambient Background Effect */}
      <div className={cn(
        "absolute inset-0 transition-opacity duration-1000 pointer-events-none",
        isSessionActive ? "opacity-30" : "opacity-0"
      )}>
        <div className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[100px]",
             agentStatus === AgentStatus.Speaking ? "bg-blue-500/20" :
             agentStatus === AgentStatus.Listening ? "bg-green-500/20" :
             agentStatus === AgentStatus.Thinking ? "bg-yellow-500/20" : "bg-transparent"
        )} />
      </div>

      <div className="z-10 flex flex-col items-center space-y-12 max-w-md w-full">
        <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">{courseTitle} AI Tutor</h2>
            <p className="text-muted-foreground">Tap the microphone to start learning</p>
        </div>

        {/* Main Interaction Circle */}
        <div className="relative">
             <div 
                className={cn(
                    "w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 border-4",
                    agentStatus === AgentStatus.Speaking ? "bg-blue-500/10 border-blue-500 shadow-[0_0_50px_rgba(59,130,246,0.4)] scale-110" : 
                    agentStatus === AgentStatus.Thinking ? "bg-yellow-500/10 border-yellow-500 animate-pulse" :
                    agentStatus === AgentStatus.Listening ? "bg-green-500/10 border-green-500" : 
                    "bg-muted border-muted-foreground/20"
                )}
                style={{
                    transform: agentStatus === AgentStatus.Listening ? `scale(${1 + volume * 0.5})` : undefined
                }}
             >
                {agentStatus === AgentStatus.Listening && <Mic className="w-16 h-16 text-green-500" />}
                {agentStatus === AgentStatus.Speaking && (
                    <div className="flex items-center gap-1">
                        <div className="w-2 h-8 bg-blue-500 rounded-full animate-[bounce_1s_infinite]" />
                        <div className="w-2 h-12 bg-blue-500 rounded-full animate-[bounce_1s_infinite_0.1s]" />
                        <div className="w-2 h-8 bg-blue-500 rounded-full animate-[bounce_1s_infinite_0.2s]" />
                    </div>
                )}
                {agentStatus === AgentStatus.Thinking && <Loader2 className="w-16 h-16 text-yellow-500 animate-spin" />}
                {agentStatus === AgentStatus.Idle && <Mic className="w-16 h-16 text-muted-foreground" />}
                {agentStatus === AgentStatus.Error && <X className="w-16 h-16 text-red-500" />}
             </div>
        </div>

        <div className="flex flex-col items-center space-y-4">
             <p className={cn("text-xl font-medium tracking-wide transition-colors", getStatusColor())}>
                {agentStatus}
             </p>

             <Button
                size="lg"
                onClick={handleToggleSession}
                className={cn(
                    "rounded-full px-8 py-6 text-lg font-semibold shadow-lg transition-all",
                    isSessionActive 
                        ? "bg-red-500 hover:bg-red-600 text-white" 
                        : "bg-primary hover:bg-primary/90"
                )}
              >
                {isSessionActive ? (
                    <>
                        <Square className="mr-2 h-5 w-5 fill-current" />
                        End Session
                    </>
                ) : (
                    <>
                        <Mic className="mr-2 h-5 w-5" />
                        Start Conversation
                    </>
                )}
              </Button>
        </div>
      </div>
    </div>
  )
}
