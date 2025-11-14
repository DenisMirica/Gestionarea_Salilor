"use client"

import { useNavigate } from "react-router-dom"
import { useAuth } from "../../context/authcontext"
import { useState, useEffect } from "react"
import axios from "axios"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"
import PopupNotification from "../components/popup-notification"

const Dashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()

  const nume = user?.nume || user?.Nume || user?.name || ""

  const [stats, setStats] = useState({
    totalSali: 0,
    rezervariActive: 0,
    utilizatoriInregistrati: 0,
    loading: true,
  })

  const [topSali, setTopSali] = useState([])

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


  // Adaugă această funcție în Dashboard.jsx

const getReservationStatus = (rezervare) => {
  if (!rezervare) return { key: "necunoscut", text: "Necunoscut" };

  // Verifică dacă rezervarea este anulată prin status
  if (rezervare.status === "Anulata" || rezervare.Status === "Anulata" || rezervare.anulata || rezervare.Anulata) {
    return { key: "anulate", text: "Anulată" };
  }

  // Dacă nu e anulată, verifică data
  const now = new Date();
  const endDate = new Date((rezervare.dataEnd ?? rezervare.dataend ?? rezervare.DataEnd) + "Z");

  if (endDate < now) {
    return { key: "finalizate", text: "Finalizată" };
  } else {
    return { key: "active", text: "Activă" };
  }
};

  useEffect(() => {
    const API = import.meta.env.VITE_API_URL

    const fetchStats = async () => {
      try {
        const [saliRes, rezervariRes, utilizatoriRes] = await Promise.all([
          axios.get(`${API}/Sala`, { withCredentials: true }),
          axios.get(`${API}/Rezervare/all`, { withCredentials: true }),
          axios.get(`${API}/User`, { withCredentials: true }),
        ])

        const totalSali = Array.isArray(saliRes.data) ? saliRes.data.length : (saliRes.data.total ?? 0)

        const toateRezervarile = Array.isArray(rezervariRes.data)
          ? rezervariRes.data
          : (rezervariRes.data.rezervari ?? [])

        const utilizatoriInregistrati = Array.isArray(utilizatoriRes.data)
          ? utilizatoriRes.data.length
          : (utilizatoriRes.data.total ?? 0)

          // Acesta este codul CORECT
          const rezervariActive = toateRezervarile.filter(
            (r) => getReservationStatus(r).key === "active"
          ).length;

        setStats({
          totalSali,
          rezervariActive,
          utilizatoriInregistrati,
          loading: false,
        })

        const rezervariPeSala = {}
        toateRezervarile.forEach((rez) => {
          const id = rez.salaId || rez.SalaId || rez.idSala
          if (!id) return
          rezervariPeSala[id] = (rezervariPeSala[id] || 0) + 1
        })

        const celeMaiPopulare = saliRes.data
          .map((s) => ({
            ...s,
            totalRezervari: rezervariPeSala[s.id] || 0,
          }))
          .sort((a, b) => b.totalRezervari - a.totalRezervari)
          .slice(0, 2)
        setTopSali(celeMaiPopulare)
      } catch (err) {
        console.error("Eroare la încărcarea statisticilor:", err)

        const errorMessage = err.response?.data?.message || err.message || "A apărut o eroare la încărcarea datelor."
        triggerPopup(`❌ ${errorMessage}`, "error")

        setStats({
          totalSali: 0,
          rezervariActive: 0,
          utilizatoriInregistrati: 0,
          loading: false,
        })
        setTopSali([])
      }
    }

    fetchStats()
  }, [])

  const handleNavigation = (path) => {
    navigate(path)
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
          top: "10%",
          left: "5%",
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
          top: "60%",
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

      {/* 5. Adaugă PopupNotification aici */}
      {showPopup && (
        <PopupNotification message={popupMessage} type={popupType} duration={5000} onClose={handleClosePopup} />
      )}

      {/* Hero Section */}
      <div
        style={{
          position: "relative",
          padding: "2.5rem 1rem",
          textAlign: "center",
          background: "rgba(255,255,255,0.1)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(255,255,255,0.2)",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: "1.5rem",
            }}
          >
            <div
              style={{
                width: "60px",
                height: "60px",
                backgroundColor: "rgba(255,255,255,0.2)",
                borderRadius: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "30px",
              }}
            >
              👋
            </div>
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
            Bine ai venit,
          </h1>
          <h2
            style={{
              fontSize: "2.2rem",
              fontWeight: "bold",
              color: "#fbbf24",
              marginBottom: "1rem",
              margin: "0 0 1rem 0",
              textShadow: "0 4px 8px rgba(0,0,0,0.3)",
            }}
          >
            {nume}!
          </h2>
          <p
            style={{
              fontSize: "1.1rem",
              color: "rgba(255,255,255,0.9)",
              maxWidth: "600px",
              margin: "0 auto",
              lineHeight: "1.6",
              textShadow: "0 2px 4px rgba(0,0,0,0.2)",
            }}
          >
            Găsește și rezervă sala perfectă pentru evenimentul tău
          </p>
        </div>
      </div>

      {/* Statistici Section */}
      <div
        style={{
          padding: "2rem 1rem",
          background: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {/* Section Header */}
          <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  width: "50px",
                  height: "50px",
                  backgroundColor: "rgba(255,255,255,0.2)",
                  borderRadius: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                }}
              >
                📊
              </div>
            </div>
            <h2
              style={{
                fontSize: "1.75rem",
                fontWeight: "bold",
                color: "white",
                marginBottom: "0.5rem",
                margin: "0 0 0.5rem 0",
                textShadow: "0 4px 8px rgba(0,0,0,0.3)",
              }}
            >
              Statistici de Top
            </h2>
            <p
              style={{
                fontSize: "0.95rem",
                color: "rgba(255,255,255,0.8)",
                maxWidth: "500px",
                margin: "0 auto",
              }}
            >
              Urmărește performanța platformei în timp real
            </p>
          </div>

          {/* Stats Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "2rem",
            }}
          >
            {/* Total Săli */}
            <div
              style={{
                background: "rgba(255, 255, 255, 0.95)",
                backdropFilter: "blur(10px)",
                borderRadius: "20px",
                padding: "1.5rem",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
                transition: "all 0.3s ease",
                position: "relative",
                overflow: "hidden",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)"
                e.currentTarget.style.boxShadow = "0 12px 40px rgba(0, 0, 0, 0.15)"
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)"
                e.currentTarget.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.1)"
              }}
            >
              {/* Gradient Background */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "4px",
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                }}
              ></div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    width: "50px",
                    height: "50px",
                    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                    borderRadius: "16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "20px",
                  }}
                >
                  🏢
                </div>
                <div style={{ textAlign: "right" }}>
                  {stats.loading ? (
                    <div
                      style={{
                        width: "60px",
                        height: "40px",
                        background: "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
                        backgroundSize: "200% 100%",
                        animation: "shimmer 1.5s infinite",
                        borderRadius: "8px",
                      }}
                    ></div>
                  ) : (
                    <div
                      style={{
                        fontSize: "2.2rem",
                        fontWeight: "bold",
                        color: "#10b981",
                        lineHeight: "1",
                      }}
                    >
                      {stats.totalSali}
                    </div>
                  )}
                </div>
              </div>

              <h3
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "bold",
                  color: "#1f2937",
                  marginBottom: "0.5rem",
                  margin: "0 0 0.5rem 0",
                }}
              >
                Total Săli
              </h3>
              <p
                style={{
                  color: "#6b7280",
                  fontSize: "0.875rem",
                  margin: 0,
                }}
              >
                Numărul total de săli disponibile pe platformă
              </p>
            </div>

            {/* Rezervări Active */}
            <div
              style={{
                background: "rgba(255, 255, 255, 0.95)",
                backdropFilter: "blur(10px)",
                borderRadius: "20px",
                padding: "1.5rem",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
                transition: "all 0.3s ease",
                position: "relative",
                overflow: "hidden",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)"
                e.currentTarget.style.boxShadow = "0 12px 40px rgba(0, 0, 0, 0.15)"
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)"
                e.currentTarget.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.1)"
              }}
            >
              {/* Gradient Background */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "4px",
                  background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                }}
              ></div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    width: "50px",
                    height: "50px",
                    background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                    borderRadius: "16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "20px",
                  }}
                >
                  📅
                </div>
                <div style={{ textAlign: "right" }}>
                  {stats.loading ? (
                    <div
                      style={{
                        width: "60px",
                        height: "40px",
                        background: "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
                        backgroundSize: "200% 100%",
                        animation: "shimmer 1.5s infinite",
                        borderRadius: "8px",
                      }}
                    ></div>
                  ) : (
                    <div
                      style={{
                        fontSize: "2.2rem",
                        fontWeight: "bold",
                        color: "#8b5cf6",
                        lineHeight: "1",
                      }}
                    >
                      {stats.rezervariActive}
                    </div>
                  )}
                </div>
              </div>

              <h3
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "bold",
                  color: "#1f2937",
                  marginBottom: "0.5rem",
                  margin: "0 0 0.5rem 0",
                }}
              >
                Rezervări Active
              </h3>
              <p
                style={{
                  color: "#6b7280",
                  fontSize: "0.875rem",
                  margin: 0,
                }}
              >
                Rezervări în desfășurare sau programate pentru viitor
              </p>
            </div>

            {/* Utilizatori Înregistrați */}
            <div
              style={{
                background: "rgba(255, 255, 255, 0.95)",
                backdropFilter: "blur(10px)",
                borderRadius: "20px",
                padding: "1.5rem",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
                transition: "all 0.3s ease",
                position: "relative",
                overflow: "hidden",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)"
                e.currentTarget.style.boxShadow = "0 12px 40px rgba(0, 0, 0, 0.15)"
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)"
                e.currentTarget.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.1)"
              }}
            >
              {/* Gradient Background */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "4px",
                  background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                }}
              ></div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    width: "50px",
                    height: "50px",
                    background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                    borderRadius: "16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "20px",
                  }}
                >
                  👥
                </div>
                <div style={{ textAlign: "right" }}>
                  {stats.loading ? (
                    <div
                      style={{
                        width: "60px",
                        height: "40px",
                        background: "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
                        backgroundSize: "200% 100%",
                        animation: "shimmer 1.5s infinite",
                        borderRadius: "8px",
                      }}
                    ></div>
                  ) : (
                    <div
                      style={{
                        fontSize: "2.2rem",
                        fontWeight: "bold",
                        color: "#f59e0b",
                        lineHeight: "1",
                      }}
                    >
                      {stats.utilizatoriInregistrati}
                    </div>
                  )}
                </div>
              </div>

              <h3
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "bold",
                  color: "#1f2937",
                  marginBottom: "0.5rem",
                  margin: "0 0 0.5rem 0",
                }}
              >
                Utilizatori Înregistrați
              </h3>
              <p
                style={{
                  color: "#6b7280",
                  fontSize: "0.875rem",
                  margin: 0,
                }}
              >
                Numărul total de utilizatori activi pe platformă
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Săli Recomandate Section */}
      <main style={{ flex: 1, padding: "3rem 1rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {/* Section Header */}
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  width: "64px",
                  height: "64px",
                  backgroundColor: "rgba(255,255,255,0.2)",
                  borderRadius: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "32px",
                }}
              >
                ⭐
              </div>
            </div>
            <h2
              style={{
                fontSize: "2.5rem",
                fontWeight: "bold",
                color: "white",
                marginBottom: "1rem",
                margin: "0 0 1rem 0",
                textShadow: "0 4px 8px rgba(0,0,0,0.3)",
              }}
            >
              Săli Recomandate
            </h2>
            <p
              style={{
                fontSize: "1.125rem",
                color: "rgba(255,255,255,0.8)",
                maxWidth: "600px",
                margin: "0 auto",
              }}
            >
              Cele mai populare săli pentru evenimentele tale
            </p>
          </div>

          {/* Rooms Grid – dinamic */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(500px, 1fr))",
              gap: "2rem",
            }}
          >
            {topSali.map((sala) => (
              <div
                key={sala.id}
                style={{
                  backgroundColor: "rgba(255,255,255,0.95)",
                  borderRadius: "20px",
                  overflow: "hidden",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                  backdropFilter: "blur(10px)",
                  transition: "transform .3s, box-shadow .3s",
                  position: "relative",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateY(-8px)"
                  e.currentTarget.style.boxShadow = "0 16px 48px rgba(0,0,0,.15)"
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateY(0)"
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,.1)"
                }}
              >
                {/* badge “Populară” */}
                <div
                  style={{
                    position: "absolute",
                    top: "1rem",
                    left: "1rem",
                    zIndex: 10,
                    background: "rgba(249,115,22,.9)",
                    color: "white",
                    padding: ".5rem 1rem",
                    borderRadius: "20px",
                    fontSize: ".875rem",
                    fontWeight: 500,
                    backdropFilter: "blur(10px)",
                  }}
                >
                  🔥 Populară · {sala.totalRezervari}
                </div>

                {/* galerie – primele 2 imagini */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "2px",
                  }}
                >
                  {(sala.imagini?.slice(0, 2) ?? []).map((img, i) => (
                    <img
                      key={i}
                      src={`${import.meta.env.VITE_API_URL.replace("/api", "")}/${img}`}
                      alt={`${sala.nume} – ${i + 1}`}
                      style={{
                        height: "200px",
                        width: "100%",
                        objectFit: "cover",
                        transition: "transform .3s",
                      }}
                      onMouseOver={(e) => (e.target.style.transform = "scale(1.05)")}
                      onMouseOut={(e) => (e.target.style.transform = "scale(1)")}
                      onError={(e) => (e.target.src = "/placeholder.svg")}
                    />
                  ))}
                </div>

                {/* conținut card */}
                <div style={{ padding: "2rem" }}>
                  {/* titlu + preț */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "1rem",
                    }}
                  >
                    <h3
                      style={{
                        fontSize: "1.5rem",
                        fontWeight: "bold",
                        color: "#1f2937",
                        margin: 0,
                      }}
                    >
                      {sala.nume}
                    </h3>
                    <div style={{ textAlign: "right" }}>
                      {sala.pret && (
                        <>
                          <div
                            style={{
                              fontSize: "1.5rem",
                              fontWeight: "bold",
                              color: "#3b82f6",
                            }}
                          >
                            {sala.pret} RON
                          </div>
                          <div
                            style={{
                              fontSize: ".875rem",
                              color: "#6b7280",
                            }}
                          >
                            per oră
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* capacitate */}
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      background: "#f3f4f6",
                      padding: ".5rem 1rem",
                      borderRadius: "8px",
                      marginBottom: "1rem",
                    }}
                  >
                    <span style={{ marginRight: ".5rem" }}>👥</span>
                    <span style={{ fontWeight: 600, color: "#3b82f6" }}>{sala.capacitate} persoane</span>
                  </div>

                  {/* descriere */}
                  <p
                    style={{
                      color: "#4b5563",
                      lineHeight: 1.6,
                      margin: "0 0 1.5rem 0",
                    }}
                  >
                    {sala.descriere}
                  </p>

                  {/* buton rezervă */}
                  <button
                    onClick={() => navigate(`/rezervare/${sala.id}`)}
                    style={{
                      width: "100%",
                      padding: ".75rem 1.5rem",
                      background: "linear-gradient(135deg,#3b82f6 0%,#2563eb 100%)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "12px",
                      fontSize: "1rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      transition: "transform .15s, box-shadow .15s",
                      boxShadow: "0 4px 12px rgba(59,130,246,.3)",
                    }}
                    onMouseOver={(e) => {
                      e.target.style.transform = "translateY(-2px)"
                      e.target.style.boxShadow = "0 8px 20px rgba(59,130,246,.4)"
                    }}
                    onMouseOut={(e) => {
                      e.target.style.transform = "translateY(0)"
                      e.target.style.boxShadow = "0 4px 12px rgba(59,130,246,.3)"
                    }}
                  >
                    🗓️ Rezervă acum
                  </button>
                </div>
              </div>
            ))}

            {/* fallback */}
            {topSali.length === 0 && (
              <div style={{ color: "white", gridColumn: "1 / -1", textAlign: "center" }}>
                Nu există deocamdată săli populare.
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  )
}

export default Dashboard
