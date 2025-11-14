"use client"

import { useState, useEffect } from "react"

export default function PopupNotification({ message, type = "info", duration = 3000, onClose }) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false)
        if (onClose) onClose()
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [duration, onClose])

  if (!isVisible || !message) return null

  // Determine background color based on type or message content
  const getBackgroundColor = () => {
    if (type === "success" || message.startsWith("✅")) {
      return "rgba(34, 197, 94, 0.95)"
    } else if (type === "error" || message.startsWith("❌")) {
      return "rgba(239, 68, 68, 0.95)"
    } else if (type === "warning" || message.startsWith("⚠️")) {
      return "rgba(245, 158, 11, 0.95)"
    } else {
      return "rgba(59, 130, 246, 0.95)"
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        top: "6rem",
        right: "1rem",
        zIndex: 1000,
        background: getBackgroundColor(),
        color: "white",
        padding: "1rem 1.5rem",
        borderRadius: "12px",
        fontSize: "0.875rem",
        fontWeight: "500",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
        backdropFilter: "blur(10px)",
        maxWidth: "350px",
        minWidth: "250px",
        animation: "slideIn 0.3s ease-out",
        border: "1px solid rgba(255, 255, 255, 0.2)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <div
          style={{
            fontSize: "0.875rem",
            color: "white",
            fontWeight: "500",
            lineHeight: "1.4",
            flex: 1,
          }}
        >
          {message}
        </div>
        <button
          onClick={() => {
            setIsVisible(false)
            if (onClose) onClose()
          }}
          style={{
            background: "rgba(255, 255, 255, 0.2)",
            border: "none",
            cursor: "pointer",
            fontSize: "1.125rem",
            color: "white",
            padding: "0.25rem",
            width: "24px",
            height: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "6px",
            transition: "all 0.2s ease",
            flexShrink: 0,
          }}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = "rgba(255, 255, 255, 0.3)"
            e.target.style.transform = "scale(1.1)"
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = "rgba(255, 255, 255, 0.2)"
            e.target.style.transform = "scale(1)"
          }}
        >
          ×
        </button>
      </div>
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  )
}
