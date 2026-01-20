"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"

export function useStudyTracker() {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const pathname = usePathname()
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const isTrackingRef = useRef(false) // To prevent multiple timers starting

  // Function to send API requests
  const sendStudyUpdate = async (action: "start" | "ping" | "end", currentSessionId: string | null = null) => {
    try {
      const payload = { action, sessionId: currentSessionId }
      const response = await fetch("/api/study-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })
      
      // Log response for debugging
      console.log(`Study Session API Response Status: ${response.status}`);
      console.log(`Study Session API Response OK: ${response.ok}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Study Session API Error (${response.status}): ${errorText}`);
        return null; // Don't try to parse as JSON if not OK
      }

      // Check if response has content type application/json before parsing
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = await response.json()
        if (data.success && data.sessionId) {
          setSessionId(data.sessionId)
          return data.sessionId
        } else {
          console.error("Failed to update study session:", data.message, data)
          return null
        }
      } else {
        const rawResponse = await response.text();
        console.error("Study Session API did not return JSON. Raw response:", rawResponse);
        return null;
      }
    } catch (error) {
      console.error("Error sending study session update:", error)
      return null
    }
  }

  // Start/End session on component mount/unmount or user login/logout (handled by Supabase)
  useEffect(() => {
    // Only start tracking if not already tracking
    if (!isTrackingRef.current) {
      isTrackingRef.current = true; // Mark as tracking

      // Start a session when the component mounts
      sendStudyUpdate("start").then(id => {
        if (id) {
          setSessionId(id)
          // Set up ping interval
          timerRef.current = setInterval(() => {
            sendStudyUpdate("ping", id)
          }, 60 * 1000) // Every 1 minute
        }
      })
    }

    // Clean up function: end session when component unmounts (e.g., user closes tab/browser)
    const handleBeforeUnload = () => {
      if (sessionId) {
        // Use navigator.sendBeacon for reliable send on unload
        // or a simple fetch with keepalive
        fetch("/api/study-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "end", sessionId }),
          keepalive: true, // Important for unload events
        }).catch(e => console.error("Error sending end session beacon:", e));
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      isTrackingRef.current = false;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      // Clear interval on unmount
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      window.removeEventListener("beforeunload", handleBeforeUnload);
      isTrackingRef.current = false;
    }
  }, [sessionId]) // Rerun if sessionId changes (e.g., new session started)

  // Potentially end session if user navigates away from "active" pages
  // For now, let's keep it simple: tracking is global as long as the app is open.
  // If we wanted to track only specific routes, we'd add pathname checks here.
}