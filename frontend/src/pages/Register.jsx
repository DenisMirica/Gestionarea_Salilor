"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../context/authcontext"
import PopupNotification from "../components/popup-notification"
import axios from "axios"

export default function Register() {
  const [email, setEmail] = useState("")
  const [nume, setNume] = useState("")
  const [telefon, setTelefon] = useState("")
  const [parola, setParola] = useState("")
  const [confirmaParola, setConfirmaParola] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { user, loading } = useAuth()

  const [showPopup, setShowPopup] = useState(false)
  const [popupMessage, setPopupMessage] = useState("")
  const [popupType, setPopupType] = useState("info")

  const triggerPopup = (message, type = "info", duration = 5000) => {
    setPopupMessage(message)
    setPopupType(type)
    setShowPopup(true)
    if (duration > 0) {
      const timer = setTimeout(() => {
        setShowPopup(false)
      }, duration)
      return () => clearTimeout(timer)
    }
  }

  const handleClosePopup = () => {
    setShowPopup(false)
    setPopupMessage("")
    setPopupType("info")
  }

  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard")
    }
  }, [loading, user, navigate])

  const validateForm = () => {
    if (!email || !nume || !telefon || !parola || !confirmaParola) {
      triggerPopup("⚠️ Completează toate câmpurile.", "warning")
      return false
    }

    if (parola !== confirmaParola) {
      triggerPopup("⚠️ Parolele nu coincid.", "warning")
      return false
    }

    if (parola.length < 6) {
      triggerPopup("⚠️ Parola trebuie să aibă cel puțin 6 caractere.", "warning")
      return false
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      triggerPopup("⚠️ Adresa de email nu este validă.", "warning")
      return false
    }

    const phoneRegex = /^[0-9+\-\s()]{10,}$/
    if (!phoneRegex.test(telefon)) {
      triggerPopup("⚠️ Numărul de telefon nu este valid.", "warning")
      return false
    }

    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setSubmitting(true)
    triggerPopup("⏳ Se creează contul...", "info", 0)

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/User/register`, {
        email: email.trim(),
        nume: nume.trim(),
        telefon: telefon.trim(),
        parola: parola,
        rol: "User",
      })

      triggerPopup("✅ Cont creat cu succes! Redirecționare către login...", "success", 4000)
      setTimeout(() => {
        navigate("/login")
      }, 3900)
    } catch (err) {
      console.error("Registration failed:", err)
      const errorMessage = err.response?.data?.message || "Eroare la crearea contului."
      if (errorMessage.includes("email")) {
        triggerPopup("❌ Adresa de email este deja folosită.", "error")
      } else {
        triggerPopup(`❌ ${errorMessage}`, "error")
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          position: "relative",
        }}
      >
        {/* Elemente decorative de fundal */}
        <div
          style={{
            position: "absolute",
            top: "20%",
            left: "10%",
            width: "200px",
            height: "200px",
            background: "rgba(255,255,255,0.1)",
            borderRadius: "50%",
            filter: "blur(40px)",
            animation: "float 6s ease-in-out infinite",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            bottom: "20%",
            right: "10%",
            width: "150px",
            height: "150px",
            background: "rgba(255,255,255,0.08)",
            borderRadius: "50%",
            filter: "blur(30px)",
            animation: "float 8s ease-in-out infinite reverse",
          }}
        ></div>

        <div
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(10px)",
            borderRadius: "20px",
            padding: "2rem",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              border: "4px solid #667eea",
              borderTop: "4px solid transparent",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }}
          ></div>
          <span
            style={{
              color: "#1f2937",
              fontSize: "1.1rem",
              fontWeight: "500",
            }}
          >
            Se încarcă...
          </span>
        </div>

        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: "1rem",
        position: "relative",
      }}
    >
      {/* Elemente decorative de fundal */}
      <div
        style={{
          position: "absolute",
          top: "15%",
          left: "8%",
          width: "200px",
          height: "200px",
          background: "rgba(255,255,255,0.1)",
          borderRadius: "50%",
          filter: "blur(40px)",
          animation: "float 6s ease-in-out infinite",
        }}
      ></div>
      <div
        style={{
          position: "absolute",
          bottom: "15%",
          right: "8%",
          width: "150px",
          height: "150px",
          background: "rgba(255,255,255,0.08)",
          borderRadius: "50%",
          filter: "blur(30px)",
          animation: "float 8s ease-in-out infinite reverse",
        }}
      ></div>

      <div
        style={{
          width: "100%",
          maxWidth: "500px",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(15px)",
          borderRadius: "24px",
          padding: "3rem 2.5rem",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Header decorativ */}
        <div
          style={{
            textAlign: "center",
            marginBottom: "2.5rem",
          }}
        >
          <div
            style={{
              width: "80px",
              height: "80px",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              borderRadius: "20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.5rem",
              fontSize: "32px",
              boxShadow: "0 8px 20px rgba(102, 126, 234, 0.3)",
            }}
          >
            👤
          </div>
          <h1
            style={{
              fontSize: "2rem",
              fontWeight: "bold",
              color: "#1f2937",
              marginBottom: "0.5rem",
              margin: "0 0 0.5rem 0",
            }}
          >
            Creează cont nou
          </h1>
          <p
            style={{
              color: "#6b7280",
              fontSize: "1rem",
              margin: 0,
            }}
          >
            Înregistrează-te pentru a accesa platforma
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Email */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label
              htmlFor="email"
              style={{
                fontSize: "0.875rem",
                fontWeight: "600",
                color: "#374151",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <span style={{ fontSize: "1rem" }}>📧</span>
              Adresa de email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              placeholder="ex: utilizator@mail.com"
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                border: "2px solid rgba(209, 213, 219, 0.3)",
                borderRadius: "12px",
                fontSize: "1rem",
                background: "rgba(255, 255, 255, 0.8)",
                backdropFilter: "blur(10px)",
                transition: "all 0.3s ease",
                outline: "none",
                boxSizing: "border-box",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#667eea"
                e.target.style.boxShadow = "0 0 0 3px rgba(102, 126, 234, 0.1)"
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(209, 213, 219, 0.3)"
                e.target.style.boxShadow = "none"
              }}
            />
          </div>

          {/* Nume */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label
              htmlFor="nume"
              style={{
                fontSize: "0.875rem",
                fontWeight: "600",
                color: "#374151",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <span style={{ fontSize: "1rem" }}>👨‍💼</span>
              Nume complet
            </label>
            <input
              id="nume"
              type="text"
              value={nume}
              onChange={(e) => setNume(e.target.value)}
              disabled={submitting}
              placeholder="ex: Ion Popescu"
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                border: "2px solid rgba(209, 213, 219, 0.3)",
                borderRadius: "12px",
                fontSize: "1rem",
                background: "rgba(255, 255, 255, 0.8)",
                backdropFilter: "blur(10px)",
                transition: "all 0.3s ease",
                outline: "none",
                boxSizing: "border-box",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#667eea"
                e.target.style.boxShadow = "0 0 0 3px rgba(102, 126, 234, 0.1)"
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(209, 213, 219, 0.3)"
                e.target.style.boxShadow = "none"
              }}
            />
          </div>

          {/* Telefon */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label
              htmlFor="telefon"
              style={{
                fontSize: "0.875rem",
                fontWeight: "600",
                color: "#374151",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <span style={{ fontSize: "1rem" }}>📱</span>
              Număr de telefon
            </label>
            <input
              id="telefon"
              type="tel"
              value={telefon}
              onChange={(e) => setTelefon(e.target.value)}
              disabled={submitting}
              placeholder="ex: 0721234567"
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                border: "2px solid rgba(209, 213, 219, 0.3)",
                borderRadius: "12px",
                fontSize: "1rem",
                background: "rgba(255, 255, 255, 0.8)",
                backdropFilter: "blur(10px)",
                transition: "all 0.3s ease",
                outline: "none",
                boxSizing: "border-box",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#667eea"
                e.target.style.boxShadow = "0 0 0 3px rgba(102, 126, 234, 0.1)"
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(209, 213, 219, 0.3)"
                e.target.style.boxShadow = "none"
              }}
            />
          </div>

          {/* Parola */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label
              htmlFor="parola"
              style={{
                fontSize: "0.875rem",
                fontWeight: "600",
                color: "#374151",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <span style={{ fontSize: "1rem" }}>🔑</span>
              Parola
            </label>
            <input
              id="parola"
              type="password"
              value={parola}
              onChange={(e) => setParola(e.target.value)}
              disabled={submitting}
              placeholder="••••••••"
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                border: "2px solid rgba(209, 213, 219, 0.3)",
                borderRadius: "12px",
                fontSize: "1rem",
                background: "rgba(255, 255, 255, 0.8)",
                backdropFilter: "blur(10px)",
                transition: "all 0.3s ease",
                outline: "none",
                boxSizing: "border-box",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#667eea"
                e.target.style.boxShadow = "0 0 0 3px rgba(102, 126, 234, 0.1)"
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(209, 213, 219, 0.3)"
                e.target.style.boxShadow = "none"
              }}
            />
          </div>

          {/* Confirma Parola */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label
              htmlFor="confirmaParola"
              style={{
                fontSize: "0.875rem",
                fontWeight: "600",
                color: "#374151",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <span style={{ fontSize: "1rem" }}>🔐</span>
              Confirmă parola
            </label>
            <input
              id="confirmaParola"
              type="password"
              value={confirmaParola}
              onChange={(e) => setConfirmaParola(e.target.value)}
              disabled={submitting}
              placeholder="••••••••"
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                border: "2px solid rgba(209, 213, 219, 0.3)",
                borderRadius: "12px",
                fontSize: "1rem",
                background: "rgba(255, 255, 255, 0.8)",
                backdropFilter: "blur(10px)",
                transition: "all 0.3s ease",
                outline: "none",
                boxSizing: "border-box",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#667eea"
                e.target.style.boxShadow = "0 0 0 3px rgba(102, 126, 234, 0.1)"
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(209, 213, 219, 0.3)"
                e.target.style.boxShadow = "none"
              }}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              padding: "1rem 1.5rem",
              background: submitting
                ? "linear-gradient(135deg, rgba(102, 126, 234, 0.6) 0%, rgba(118, 75, 162, 0.6) 100%)"
                : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              border: "none",
              borderRadius: "12px",
              fontSize: "1rem",
              fontWeight: "600",
              cursor: submitting ? "not-allowed" : "pointer",
              transition: "all 0.3s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              boxShadow: submitting ? "none" : "0 4px 15px rgba(102, 126, 234, 0.4)",
              transform: submitting ? "none" : "translateY(0)",
              outline: "none",
            }}
            onMouseOver={(e) => {
              if (!submitting) {
                e.target.style.transform = "translateY(-2px)"
                e.target.style.boxShadow = "0 8px 25px rgba(102, 126, 234, 0.5)"
              }
            }}
            onMouseOut={(e) => {
              if (!submitting) {
                e.target.style.transform = "translateY(0)"
                e.target.style.boxShadow = "0 4px 15px rgba(102, 126, 234, 0.4)"
              }
            }}
          >
            {submitting && (
              <div
                style={{
                  width: "20px",
                  height: "20px",
                  border: "2px solid rgba(255, 255, 255, 0.3)",
                  borderTop: "2px solid white",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                }}
              ></div>
            )}
            <span style={{ fontSize: "1.1rem" }}>{submitting ? "🔄" : "✨"}</span>
            {submitting ? "Se creează contul..." : "Creează cont"}
          </button>
        </form>

        {/* Footer decorativ */}
        <div
          style={{
            textAlign: "center",
            marginTop: "2rem",
            paddingTop: "1.5rem",
            borderTop: "1px solid rgba(209, 213, 219, 0.3)",
          }}
        >
          <p
            style={{
              color: "#6b7280",
              fontSize: "0.875rem",
              margin: "0 0 1rem 0",
            }}
          >
            🏢 SaliApp - Platforma ta de rezervări
          </p>

          {/* Login section */}
          <div
            style={{
              padding: "1rem",
              background: "rgba(102, 126, 234, 0.05)",
              borderRadius: "12px",
              border: "1px solid rgba(102, 126, 234, 0.1)",
            }}
          >
            <p
              style={{
                color: "#6b7280",
                fontSize: "0.875rem",
                margin: "0 0 1rem 0",
              }}
            >
              Ai deja cont?
            </p>
            <button
              onClick={() => navigate("/login")}
              style={{
                padding: "0.75rem 1.5rem",
                background: "transparent",
                color: "#667eea",
                border: "2px solid #667eea",
                borderRadius: "12px",
                fontSize: "0.875rem",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.3s ease",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                margin: "0 auto",
                outline: "none",
              }}
              onMouseOver={(e) => {
                e.target.style.background = "#667eea"
                e.target.style.color = "white"
                e.target.style.transform = "translateY(-2px)"
                e.target.style.boxShadow = "0 4px 15px rgba(102, 126, 234, 0.3)"
              }}
              onMouseOut={(e) => {
                e.target.style.background = "transparent"
                e.target.style.color = "#667eea"
                e.target.style.transform = "translateY(0)"
                e.target.style.boxShadow = "none"
              }}
            >
              <span style={{ fontSize: "1rem" }}>🔐</span>
              Autentifică-te
            </button>
          </div>
        </div>
      </div>

      {showPopup && (
        <PopupNotification message={popupMessage} type={popupType} duration={5000} onClose={handleClosePopup} />
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  )
}
