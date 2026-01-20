"use client"

import React, { useState, useEffect } from "react"

interface VoiceAgentEmbedProps {
  config: string
}

export function VoiceAgentEmbed({ config }: VoiceAgentEmbedProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return (
    <div className="flex items-center justify-center h-full bg-black text-white">
      <div className="animate-pulse">Loading Agent...</div>
    </div>
  )

  const trimmed = config.trim()
  
  // Check if it's just a URL
  if (trimmed.startsWith("http")) {
    return (
      <iframe 
        src={trimmed} 
        className="w-full h-full"
        frameBorder="0" 
        allowFullScreen
        allow="camera; microphone; fullscreen"
        style={{ border: 'none' }}
      />
    )
  }

  // Assume it's an iframe code or HTML
  return (
    <div 
      className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-none"
      dangerouslySetInnerHTML={{ __html: trimmed }} 
    />
  )
}
