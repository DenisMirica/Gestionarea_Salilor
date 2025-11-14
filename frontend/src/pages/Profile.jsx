"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"
import axios from "axios"
import PopupNotification from "../components/popup-notification"

const API = import.meta.env.VITE_API_URL

export default function Profile() {
  const navigate = useNavigate()
  const [userInfo, setUserInfo] = useState({
    nume: null,
    email: null,
    telefon: null,
    companie: null,
  })
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isEditingPassword, setIsEditingPassword] = useState(false)

  const [pass, setPass] = useState({ current: "", next: "", confirm: "" })

  const [loadingProfile, setLoadingProfile] = useState(false)
  const [loadingPassword, setLoadingPassword] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)

  const [stats, setStats] = useState({
    rezervariTotale: 0,
    rezervariActive: 0,
    dataInregistrarii: "Se încarcă...",
    statusCont: "Activ",
  })
  const [loadingStats, setLoadingStats] = useState(true)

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
    axios
      .get(`${API}/Auth/user/me`, { withCredentials: true })
      .then((res) => {
        const u = res.data.user ?? res.data.User ?? res.data

        setUserInfo({
          nume: u.nume ?? u.Nume ?? "",
          email: u.email ?? u.Email ?? "",
          telefon: u.telefon ?? u.Telefon ?? "",
          companie: u.companie ?? u.Companie ?? "",
        })
      })
      .catch((err) => {
        console.error("Nu s-au putut încărca datele de profil:", err)
        triggerPopup(
          "❌ Nu s-au putut încărca datele de profil. Te rugăm să încerci din nou sau să te loghezi.",
          "error",
        )
        navigate("/login") 
      })
      .finally(() => {
        setInitialLoading(false)
        fetchStats() 
      })
  }, [navigate])

  const fetchStats = async () => {
    try {
      setLoadingStats(true)
      const rezervariResponse = await axios.get(`${API}/Rezervare`, {
        withCredentials: true,
      })

      const rezervari = rezervariResponse.data
      const now = new Date()

      const rezervariTotale = rezervari.length
      const rezervariActive = rezervari.filter((r) => {
        const dataEnd = new Date(r.dataEnd)
        return dataEnd > now
      }).length

      let dataInregistrarii = "Necunoscută"
      if (rezervari.length > 0) {
        const primaRezervareSortata = rezervari.sort((a, b) => new Date(a.dataStart) - new Date(b.dataStart))[0]
        const dataPrima = new Date(primaRezervareSortata.dataStart)
        const luna = dataPrima.toLocaleDateString("ro-RO", { month: "long" })
        const an = dataPrima.getFullYear()
        dataInregistrarii = `${luna.charAt(0).toUpperCase() + luna.slice(1)} ${an}`
      } else {
        const acum = new Date()
        const luna = acum.toLocaleDateString("ro-RO", { month: "long" })
        const an = acum.getFullYear()
        dataInregistrarii = `${luna.charAt(0).toUpperCase() + luna.slice(1)} ${an}`
      }

      // Determină statusul contului
      const statusCont = rezervariActive > 0 ? "Activ" : rezervariTotale > 0 ? "Inactiv" : "Nou"

      setStats({
        rezervariTotale,
        rezervariActive,
        dataInregistrarii,
        statusCont,
      })
    } catch (error) {
      console.error("Eroare la încărcarea statisticilor:", error)
      triggerPopup("❌ Eroare la încărcarea statisticilor contului.", "error")
    } finally {
      setLoadingStats(false)
    }
  }

  /* ------------------------------------------------------------------ */
  const saveProfile = async () => {
    setLoadingProfile(true)
    triggerPopup("⏳ Se salvează modificările profilului...", "info", 0) // Notificare de progres

    try {
      console.log("Salvez profilul cu următoarele date:", userInfo)
      await axios.put(`${API}/User/me`, { ...userInfo }, { withCredentials: true })
      triggerPopup("✅ Profil actualizat cu succes!", "success")
      setIsEditingProfile(false)
      fetchStats() 
    } catch (err) {
      console.error(err)
      const errorMessage = err.response?.data?.message || err.message || "A apărut o eroare necunoscută."
      triggerPopup(`❌ Eroare la actualizarea profilului: ${errorMessage}`, "error")
    } finally {
      setLoadingProfile(false)
    }
  }

  const changePassword = async () => {
    if (!pass.current) {
      triggerPopup("❌ Introdu parola curentă.", "error")
      return
    }
    if (pass.next !== pass.confirm) {
      triggerPopup("❌ Noile parole nu coincid.", "error")
      return
    }
    if (pass.next.length < 6) {
      triggerPopup("❌ Parola trebuie să aibă cel puțin 6 caractere.", "error")
      return
    }

    setLoadingPassword(true)
    triggerPopup("⏳ Se schimbă parola...", "info", 0) 

    try {
      await axios.put(
        `${API}/Auth/user/password`,
        { currentPassword: pass.current, newPassword: pass.next },
        { withCredentials: true },
      )
      triggerPopup("✅ Parola a fost schimbată cu succes!", "success")
      setIsEditingPassword(false)
      setPass({ current: "", next: "", confirm: "" }) 
    } catch (err) {
      console.error(err)
      const errorMsg = err.response?.data?.message || err.message || "Eroare la schimbarea parolei"
      triggerPopup(`❌ ${errorMsg}`, "error")
    } finally {
      setLoadingPassword(false)
    }
  }

  if (initialLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          position: "relative",
        }}
      >
        {/* Elemente decorative */}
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

        <Navbar />
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(10px)",
              borderRadius: "20px",
              padding: "3rem",
              textAlign: "center",
              boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
            }}
          >
            <div
              style={{
                width: "60px",
                height: "60px",
                border: "4px solid #667eea",
                borderTop: "4px solid transparent",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 1rem",
              }}
            ></div>
            <p style={{ color: "#667eea", fontSize: "1.125rem", fontWeight: "500", margin: 0 }}>
              Se încarcă profilul...
            </p>
          </div>
        </div>
        <Footer />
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
        flexDirection: "column",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        position: "relative",
      }}
    >
      {/* Elemente decorative de fundal */}
      <div
        style={{
          position: "absolute",
          top: "15%",
          left: "8%",
          width: "180px",
          height: "180px",
          background: "rgba(255,255,255,0.1)",
          borderRadius: "50%",
          filter: "blur(40px)",
          animation: "float 6s ease-in-out infinite",
        }}
      ></div>
      <div
        style={{
          position: "absolute",
          top: "70%",
          right: "12%",
          width: "120px",
          height: "120px",
          background: "rgba(255,255,255,0.08)",
          borderRadius: "50%",
          filter: "blur(30px)",
          animation: "float 8s ease-in-out infinite reverse",
        }}
      ></div>

      <Navbar />

      {showPopup && (
        <PopupNotification
          message={popupMessage}
          type={popupType}
          duration={5000} // Default duration for standard messages
          onClose={handleClosePopup}
        />
      )}

      {/* HEADER ÎMBUNĂTĂȚIT */}
      <div
        style={{
          position: "relative",
          padding: "4rem 1rem 3rem",
          textAlign: "center",
          background: "rgba(255,255,255,0.1)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(255,255,255,0.2)",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {/* Avatar și informații utilizator */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginBottom: "2rem",
            }}
          >
            <div
              style={{
                width: "120px",
                height: "120px",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "48px",
                marginBottom: "1rem",
                border: "4px solid rgba(255,255,255,0.3)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
              }}
            >
              👤
            </div>
            <h1
              style={{
                fontSize: "2.5rem",
                fontWeight: "bold",
                color: "white",
                marginBottom: "0.5rem",
                margin: "0 0 0.5rem 0",
                textShadow: "0 4px 8px rgba(0,0,0,0.3)",
              }}
            >
              {userInfo.nume || "Utilizator"}
            </h1>
            <p
              style={{
                fontSize: "1.125rem",
                color: "rgba(255,255,255,0.8)",
                margin: "0 0 1rem 0",
              }}
            >
              {userInfo.email}
            </p>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                backgroundColor: "rgba(255,255,255,0.2)",
                padding: "0.5rem 1rem",
                borderRadius: "20px",
                color: "white",
                fontSize: "0.875rem",
                fontWeight: "500",
              }}
            >
              <span>🏢</span>
              {userInfo.companie || "Fără companie"}
            </div>
          </div>

          <p
            style={{
              fontSize: "1.125rem",
              color: "rgba(255,255,255,0.8)",
              maxWidth: "500px",
              margin: "0 auto",
            }}
          >
            Gestionează-ți profilul și securitatea contului
          </p>
        </div>
      </div>

      <main style={{ flex: 1, padding: "3rem 1rem" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
          <div style={{ display: "grid", gap: "3rem" }}>
            <section
              style={{
                background: "rgba(255, 255, 255, 0.95)",
                borderRadius: "24px",
                boxShadow: "0 12px 40px rgba(0, 0, 0, 0.1)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                overflow: "hidden",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)"
                e.currentTarget.style.boxShadow = "0 16px 48px rgba(0, 0, 0, 0.15)"
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)"
                e.currentTarget.style.boxShadow = "0 12px 40px rgba(0, 0, 0, 0.1)"
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "2.5rem",
                  borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
                  background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div
                    style={{
                      width: "60px",
                      height: "60px",
                      background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                      borderRadius: "16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "24px",
                      boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                    }}
                  >
                    📝
                  </div>
                  <div>
                    <h2
                      style={{
                        fontSize: "1.75rem",
                        fontWeight: "bold",
                        color: "#1f2937",
                        margin: "0 0 0.25rem 0",
                      }}
                    >
                      Informații Personale
                    </h2>
                    <p
                      style={{
                        fontSize: "0.875rem",
                        color: "#6b7280",
                        margin: 0,
                      }}
                    >
                      Actualizează datele tale fără a introduce parola
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsEditingProfile((prev) => !prev)}
                  style={{
                    padding: "0.875rem 1.75rem",
                    borderRadius: "12px",
                    fontSize: "0.875rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    border: "none",
                    background: isEditingProfile
                      ? "rgba(156, 163, 175, 0.2)"
                      : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                    color: isEditingProfile ? "#374151" : "white",
                    boxShadow: isEditingProfile ? "none" : "0 4px 12px rgba(59, 130, 246, 0.3)",
                  }}
                  onMouseOver={(e) => {
                    if (!isEditingProfile) {
                      e.target.style.transform = "translateY(-2px)"
                      e.target.style.boxShadow = "0 8px 20px rgba(59, 130, 246, 0.4)"
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isEditingProfile) {
                      e.target.style.transform = "translateY(0)"
                      e.target.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.3)"
                    }
                  }}
                >
                  {isEditingProfile ? "❌ Anulează" : "✏️ Editează"}
                </button>
              </div>

              {/* {msg && (
                <div
                  style={{
                    padding: "1rem 2.5rem",
                    background: msg.startsWith("✅") ? "rgba(34, 197, 94, 0.1)" : "rgba(239, 68, 68, 0.1)",
                    borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
                    color: msg.startsWith("✅") ? "#166534" : "#dc2626",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                  }}
                >
                  {msg}
                </div>
              )} */}

              {/* Câmpuri profil */}
              <div
                style={{
                  padding: "2.5rem",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                  gap: "2rem",
                }}
              >
                {[
                  {
                    field: "nume",
                    label: "Nume complet",
                    icon: "👤",
                    type: "text",
                    placeholder: "Introdu numele complet",
                  },
                  {
                    field: "email",
                    label: "Adresa de email",
                    icon: "📧",
                    type: "email",
                    placeholder: "exemplu@email.com",
                  },
                  {
                    field: "telefon",
                    label: "Număr de telefon",
                    icon: "📱",
                    type: "text",
                    placeholder: "+40 123 456 789",
                  },
                  { field: "companie", label: "Compania", icon: "🏢", type: "text", placeholder: "Numele companiei" },
                ].map(({ field, label, icon, type, placeholder }) => (
                  <div key={field} style={{ position: "relative" }}>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.875rem",
                        fontWeight: "600",
                        color: "#374151",
                        marginBottom: "0.75rem",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <span style={{ fontSize: "1.125rem" }}>{icon}</span>
                      {label}
                    </label>
                    <input
                      type={type}
                      value={userInfo[field]}
                      disabled={!isEditingProfile}
                      placeholder={isEditingProfile ? placeholder : ""}
                      onChange={(e) => setUserInfo({ ...userInfo, [field]: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "1rem 1.25rem",
                        border: isEditingProfile
                          ? "2px solid rgba(59, 130, 246, 0.3)"
                          : "2px solid rgba(229, 231, 235, 1)",
                        borderRadius: "12px",
                        fontSize: "1rem",
                        background: isEditingProfile ? "white" : "#f9fafb",
                        color: "#1f2937",
                        transition: "all 0.3s ease",
                        outline: "none",
                        boxSizing: "border-box",
                      }}
                      onFocus={(e) => {
                        if (isEditingProfile) {
                          e.target.style.border = "2px solid rgba(59, 130, 246, 0.6)"
                          e.target.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)"
                        }
                      }}
                      onBlur={(e) => {
                        if (isEditingProfile) {
                          e.target.style.border = "2px solid rgba(59, 130, 246, 0.3)"
                          e.target.style.boxShadow = "none"
                        }
                      }}
                    />
                  </div>
                ))}
              </div>

              {isEditingProfile && (
                <div
                  style={{
                    padding: "2.5rem",
                    borderTop: "1px solid rgba(0, 0, 0, 0.08)",
                    background: "#f8fafc",
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "1rem",
                  }}
                >
                  <button
                    onClick={() => setIsEditingProfile(false)}
                    style={{
                      padding: "0.875rem 1.75rem",
                      background: "rgba(156, 163, 175, 0.2)",
                      color: "#374151",
                      border: "1px solid rgba(209, 213, 219, 1)",
                      borderRadius: "12px",
                      fontSize: "1rem",
                      fontWeight: "500",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                    }}
                  >
                    Anulează
                  </button>
                  <button
                    onClick={saveProfile}
                    disabled={loadingProfile}
                    style={{
                      padding: "0.875rem 2rem",
                      background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                      color: "white",
                      border: "none",
                      borderRadius: "12px",
                      fontSize: "1rem",
                      fontWeight: "600",
                      cursor: loadingProfile ? "not-allowed" : "pointer",
                      transition: "all 0.3s ease",
                      opacity: loadingProfile ? 0.7 : 1,
                      boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
                    }}
                    onMouseOver={(e) => {
                      if (!loadingProfile) {
                        e.target.style.transform = "translateY(-2px)"
                        e.target.style.boxShadow = "0 8px 20px rgba(16, 185, 129, 0.4)"
                      }
                    }}
                    onMouseOut={(e) => {
                      if (!loadingProfile) {
                        e.target.style.transform = "translateY(0)"
                        e.target.style.boxShadow = "0 4px 12px rgba(16, 185, 129, 0.3)"
                      }
                    }}
                  >
                    {loadingProfile ? "⏳ Se salvează..." : "💾 Salvează modificările"}
                  </button>
                </div>
              )}
            </section>

            {/* --------------------------- SECURITATE ---------------------- */}
            <section
              style={{
                background: "rgba(255, 255, 255, 0.95)",
                borderRadius: "24px",
                boxShadow: "0 12px 40px rgba(0, 0, 0, 0.1)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                overflow: "hidden",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)"
                e.currentTarget.style.boxShadow = "0 16px 48px rgba(0, 0, 0, 0.15)"
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)"
                e.currentTarget.style.boxShadow = "0 12px 40px rgba(0, 0, 0, 0.1)"
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "2.5rem",
                  borderBottom: isEditingPassword ? "1px solid rgba(0, 0, 0, 0.08)" : "none",
                  background: "linear-gradient(135deg, #fef2f2 0%, #fecaca 20%)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div
                    style={{
                      width: "60px",
                      height: "60px",
                      background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                      borderRadius: "16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "24px",
                      boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)",
                    }}
                  >
                    🔒
                  </div>
                  <div>
                    <h2
                      style={{
                        fontSize: "1.75rem",
                        fontWeight: "bold",
                        color: "#1f2937",
                        margin: "0 0 0.25rem 0",
                      }}
                    >
                      Securitate
                    </h2>
                    <p
                      style={{
                        fontSize: "0.875rem",
                        color: "#6b7280",
                        margin: 0,
                      }}
                    >
                      Schimbă parola pentru a-ți proteja contul
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsEditingPassword((p) => !p)}
                  style={{
                    padding: "0.875rem 1.75rem",
                    background: isEditingPassword
                      ? "rgba(156, 163, 175, 0.2)"
                      : "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                    color: isEditingPassword ? "#374151" : "white",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "0.875rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    boxShadow: isEditingPassword ? "none" : "0 4px 12px rgba(239, 68, 68, 0.3)",
                  }}
                  onMouseOver={(e) => {
                    if (!isEditingPassword) {
                      e.target.style.transform = "translateY(-2px)"
                      e.target.style.boxShadow = "0 8px 20px rgba(239, 68, 68, 0.4)"
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isEditingPassword) {
                      e.target.style.transform = "translateY(0)"
                      e.target.style.boxShadow = "0 4px 12px rgba(239, 68, 68, 0.3)"
                    }
                  }}
                >
                  {isEditingPassword ? "❌ Anulează" : "🔑 Schimbă parola"}
                </button>
              </div>

              {isEditingPassword && (
                <>
                  {/* {passwordMsg && (
                    <div
                      style={{
                        padding: "1rem 2.5rem",
                        background: passwordMsg.startsWith("✅") ? "rgba(34, 197, 94, 0.1)" : "rgba(239, 68, 68, 0.1)",
                        borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
                        color: passwordMsg.startsWith("✅") ? "#166534" : "#dc2626",
                        fontSize: "0.875rem",
                        fontWeight: "500",
                      }}
                    >
                      {passwordMsg}
                    </div>
                  )} */}

                  <div
                    style={{
                      padding: "2.5rem",
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                      gap: "2rem",
                    }}
                  >
                    {[
                      { field: "current", label: "Parola curentă", icon: "🔑", placeholder: "Introdu parola curentă" },
                      { field: "next", label: "Parola nouă", icon: "🆕", placeholder: "Introdu parola nouă" },
                      {
                        field: "confirm",
                        label: "Confirmă parola nouă",
                        icon: "✅",
                        placeholder: "Confirmă parola nouă",
                      },
                    ].map(({ field, label, icon, placeholder }) => (
                      <div key={field}>
                        <label
                          style={{
                            display: "block",
                            fontSize: "0.875rem",
                            fontWeight: "600",
                            color: "#374151",
                            marginBottom: "0.75rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                          }}
                        >
                          <span style={{ fontSize: "1.125rem" }}>{icon}</span>
                          {label}
                        </label>
                        <input
                          type="password"
                          value={pass[field]}
                          placeholder={placeholder}
                          onChange={(e) => setPass({ ...pass, [field]: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "1rem 1.25rem",
                            border: "2px solid rgba(239, 68, 68, 0.3)",
                            borderRadius: "12px",
                            fontSize: "1rem",
                            background: "white",
                            color: "#1f2937",
                            transition: "all 0.3s ease",
                            outline: "none",
                            boxSizing: "border-box",
                          }}
                          onFocus={(e) => {
                            e.target.style.border = "2px solid rgba(239, 68, 68, 0.6)"
                            e.target.style.boxShadow = "0 0 0 3px rgba(239, 68, 68, 0.1)"
                          }}
                          onBlur={(e) => {
                            e.target.style.border = "2px solid rgba(239, 68, 68, 0.3)"
                            e.target.style.boxShadow = "none"
                          }}
                        />
                      </div>
                    ))}

                    <div
                      style={{
                        gridColumn: "1 / -1",
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: "1rem",
                        marginTop: "1rem",
                        padding: "1.5rem",
                        background: "#f8fafc",
                        borderRadius: "12px",
                      }}
                    >
                      <button
                        onClick={() => {
                          setIsEditingPassword(false)
                          setPass({ current: "", next: "", confirm: "" })
                          // ELIMINĂ: setPasswordMsg("")
                        }}
                        style={{
                          padding: "0.875rem 1.75rem",
                          background: "rgba(156, 163, 175, 0.2)",
                          color: "#374151",
                          border: "1px solid rgba(209, 213, 219, 1)",
                          borderRadius: "12px",
                          fontSize: "1rem",
                          fontWeight: "500",
                          cursor: "pointer",
                          transition: "all 0.3s ease",
                        }}
                      >
                        Anulează
                      </button>
                      <button
                        onClick={changePassword}
                        disabled={loadingPassword}
                        style={{
                          padding: "0.875rem 2rem",
                          background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                          color: "white",
                          border: "none",
                          borderRadius: "12px",
                          fontSize: "1rem",
                          fontWeight: "600",
                          cursor: loadingPassword ? "not-allowed" : "pointer",
                          transition: "all 0.3s ease",
                          opacity: loadingPassword ? 0.7 : 1,
                          boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)",
                        }}
                        onMouseOver={(e) => {
                          if (!loadingPassword) {
                            e.target.style.transform = "translateY(-2px)"
                            e.target.style.boxShadow = "0 8px 20px rgba(239, 68, 68, 0.4)"
                          }
                        }}
                        onMouseOut={(e) => {
                          if (!loadingPassword) {
                            e.target.style.transform = "translateY(0)"
                            e.target.style.boxShadow = "0 4px 12px rgba(239, 68, 68, 0.3)"
                          }
                        }}
                      >
                        {loadingPassword ? "⏳ Se procesează..." : "🔐 Actualizează parola"}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>

            {/* --------------------------- STATISTICI CONT ------------------ */}
            <section
              style={{
                background: "rgba(255, 255, 255, 0.95)",
                borderRadius: "24px",
                boxShadow: "0 12px 40px rgba(0, 0, 0, 0.1)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                overflow: "hidden",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)"
                e.currentTarget.style.boxShadow = "0 16px 48px rgba(0, 0, 0, 0.15)"
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)"
                e.currentTarget.style.boxShadow = "0 12px 40px rgba(0, 0, 0, 0.1)"
              }}
            >
              <div
                style={{
                  padding: "2.5rem",
                  background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
                  <div
                    style={{
                      width: "60px",
                      height: "60px",
                      background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
                      borderRadius: "16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "24px",
                      boxShadow: "0 4px 12px rgba(14, 165, 233, 0.3)",
                    }}
                  >
                    📊
                  </div>
                  <div>
                    <h2
                      style={{
                        fontSize: "1.75rem",
                        fontWeight: "bold",
                        color: "#1f2937",
                        margin: "0 0 0.25rem 0",
                      }}
                    >
                      Activitatea Contului
                    </h2>
                    <p
                      style={{
                        fontSize: "0.875rem",
                        color: "#6b7280",
                        margin: 0,
                      }}
                    >
                      Informații despre utilizarea contului tău
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "1.5rem",
                  }}
                >
                  {[
                    {
                      icon: "🗓️",
                      label: "Rezervări totale",
                      value: loadingStats ? "..." : stats.rezervariTotale.toString(),
                      color: "#3b82f6",
                    },
                    {
                      icon: "⏰",
                      label: "Rezervări active",
                      value: loadingStats ? "..." : stats.rezervariActive.toString(),
                      color: "#10b981",
                    },
                    {
                      icon: "📅",
                      label: "Membru din",
                      value: loadingStats ? "..." : stats.dataInregistrarii,
                      color: "#8b5cf6",
                    },
                    {
                      icon: "⭐",
                      label: "Status cont",
                      value: loadingStats ? "..." : stats.statusCont,
                      color:
                        stats.statusCont === "Activ"
                          ? "#10b981"
                          : stats.statusCont === "Inactiv"
                            ? "#f59e0b"
                            : "#8b5cf6",
                    },
                  ].map((stat, index) => (
                    <div
                      key={index}
                      style={{
                        background: "white",
                        padding: "1.5rem",
                        borderRadius: "16px",
                        textAlign: "center",
                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                        border: "1px solid rgba(0, 0, 0, 0.05)",
                        position: "relative",
                        overflow: "hidden",
                      }}
                    >
                      {loadingStats && (
                        <div
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: "rgba(255, 255, 255, 0.8)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 1,
                          }}
                        >
                          <div
                            style={{
                              width: "20px",
                              height: "20px",
                              border: "2px solid #e5e7eb",
                              borderTop: "2px solid #3b82f6",
                              borderRadius: "50%",
                              animation: "spin 1s linear infinite",
                            }}
                          ></div>
                        </div>
                      )}
                      <div
                        style={{
                          fontSize: "2rem",
                          marginBottom: "0.5rem",
                        }}
                      >
                        {stat.icon}
                      </div>
                      <div
                        style={{
                          fontSize: "1.5rem",
                          fontWeight: "bold",
                          color: stat.color,
                          marginBottom: "0.25rem",
                        }}
                      >
                        {stat.value}
                      </div>
                      <div
                        style={{
                          fontSize: "0.875rem",
                          color: "#6b7280",
                          fontWeight: "500",
                        }}
                      >
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
