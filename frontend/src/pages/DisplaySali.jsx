"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../../context/authcontext"
import { useNavigate } from "react-router-dom"
import Navbar from "../components/Navbar"
import PopupNotification from "../components/popup-notification"

const API = import.meta.env.VITE_API_URL

export default function DisplaySali() {
  const [sali, setSali] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(null)

  // State pentru filtre
  const [zi, setZi] = useState("")
  const [oraStart, setOraStart] = useState("")
  const [oraEnd, setOraEnd] = useState("")
  const [minCapacitate, setMinCapacitate] = useState("")
  const [searchText, setSearchText] = useState("")
  const [showFilters, setShowFilters] = useState(false)

  // State pentru modal-uri admin
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedSala, setSelectedSala] = useState(null)
  const [editFormData, setEditFormData] = useState({
    nume: "",
    descriere: "",
    capacitate: "",
    adresa: "",
  })
  const [loadingAction, setLoadingAction] = useState(false)

  const { user } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.rol === "Admin" || user?.Rol === "Admin"

  // Stări pentru PopupNotification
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
    const fetchSali = async () => {
      try {
        // Build query parameters
        const params = new URLSearchParams()

        // Add search parameter if provided
        if (searchText.trim()) {
          params.append("search", searchText.trim())
        }

        if (zi && oraStart && oraEnd) {
          const dataStart = new Date(`${zi}T${oraStart}:00`)
          const dataEnd = new Date(`${zi}T${oraEnd}:00`)

          params.append("dataStart", dataStart.toISOString())
          params.append("dataEnd", dataEnd.toISOString())
        } else {
          const now = new Date()
          const futureDate = new Date(now.getTime() + 1)
          params.append("dataStart", now.toISOString())
          params.append("dataEnd", futureDate.toISOString())
        }

        // Add capacity parameter if provided
        if (minCapacitate && Number.parseInt(minCapacitate, 10) > 0) {
          params.append("capacity", Number.parseInt(minCapacitate, 10))
        }

        const response = await fetch(`${import.meta.env.VITE_API_URL}/Rezervare/disponibile?${params.toString()}`, {
          credentials: "include",
        })

        if (!response.ok) {
          const errorText = await response.text()
          throw new Error(`Eroare ${response.status}: ${errorText || response.statusText}`)
        }

        const data = await response.json()
        setSali(data)
      } catch (err) {
        triggerPopup(`❌ Eroare la încărcarea sălilor: ${err.message}`, "error")
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchSali()
  }, [zi, oraStart, oraEnd, minCapacitate, searchText]) // Add dependencies to refetch when filters change

  // Funcții pentru admin
  const handleEditSala = (sala) => {
    setSelectedSala(sala)
    setEditFormData({
      nume: sala.nume || "",
      descriere: sala.descriere || "",
      capacitate: sala.capacitate || "",
      adresa: sala.adresa || "",
    })
    setShowEditModal(true)
  }

  const handleDeleteSala = (sala) => {
    setSelectedSala(sala)
    setShowDeleteModal(true)
  }

  const submitEditSala = async () => {
    if (!selectedSala) return

    setLoadingAction(true)
    triggerPopup("⏳ Se actualizează sala...", "info", 0)

    try {
      const response = await fetch(`${API}/Sala/${selectedSala.id}`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nume: editFormData.nume,
          descriere: editFormData.descriere,
          capacitate: Number.parseInt(editFormData.capacitate),
          adresa: editFormData.adresa,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || `Eroare ${response.status}`)
      }

      // Reîncarcă lista de săli
      const updatedSali = sali.map((sala) =>
        sala.id === selectedSala.id
          ? { ...sala, ...editFormData, capacitate: Number.parseInt(editFormData.capacitate) }
          : sala,
      )
      setSali(updatedSali)

      setShowEditModal(false)
      setSelectedSala(null)
      triggerPopup("✅ Sala a fost actualizată cu succes!", "success")
    } catch (error) {
      console.error("Eroare la actualizarea sălii:", error)
      triggerPopup(`❌ Eroare la actualizarea sălii: ${error.message}`, "error")
    } finally {
      setLoadingAction(false)
    }
  }

  const submitDeleteSala = async () => {
    if (!selectedSala) return

    setLoadingAction(true)
    triggerPopup("⏳ Se șterge sala...", "info", 0)

    try {
      const response = await fetch(`${API}/Sala/${selectedSala.id}`, {
        method: "DELETE",
        credentials: "include",
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || `Eroare ${response.status}`)
      }

      // Elimină sala din listă
      const updatedSali = sali.filter((sala) => sala.id !== selectedSala.id)
      setSali(updatedSali)

      setShowDeleteModal(false)
      setSelectedSala(null)
      triggerPopup("✅ Sala a fost ștearsă cu succes!", "success")
    } catch (error) {
      console.error("Eroare la ștergerea sălii:", error)
      triggerPopup(`❌ Eroare la ștergerea sălii: ${error.message}`, "error")
    } finally {
      setLoadingAction(false)
    }
  }

  const saliFiltrate = sali

  const clearFilters = () => {
    setZi("")
    setOraStart("")
    setOraEnd("")
    setMinCapacitate("")
    setSearchText("")
    triggerPopup("✅ Filtrele au fost resetate!", "success", 3000)
  }

  const hasActiveFilters = zi || oraStart || oraEnd || minCapacitate || searchText

  const openImageModal = (src, alt, index, allImages) => setSelectedImage({ src, alt, index, allImages })
  const closeImageModal = () => setSelectedImage(null)

  const navigateImage = (direction) => {
    if (!selectedImage || !selectedImage.allImages) return

    const totalImages = selectedImage.allImages.length
    let newIndex = selectedImage.index + direction

    // Loop around if we reach the end or beginning
    if (newIndex >= totalImages) newIndex = 0
    if (newIndex < 0) newIndex = totalImages - 1

    const newImage = selectedImage.allImages[newIndex]
    setSelectedImage({
      src: `${import.meta.env.VITE_API_URL.replace("/api", "")}/${newImage}`,
      alt: selectedImage.alt,
      index: newIndex,
      allImages: selectedImage.allImages,
    })
  }

  // Loading State
  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          position: "relative",
        }}
      >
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
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "calc(100vh - 5rem)",
            padding: "2rem",
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(255,255,255,0.9)",
              padding: "2rem 3rem",
              borderRadius: "12px",
              textAlign: "center",
              boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
              backdropFilter: "blur(10px)",
            }}
          >
            <div
              style={{
                width: "3rem",
                height: "3rem",
                border: "4px solid #667eea",
                borderTop: "4px solid transparent",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 1rem auto",
              }}
            ></div>
            <p
              style={{
                fontSize: "1.125rem",
                color: "#667eea",
                fontWeight: "500",
                margin: 0,
              }}
            >
              Se încarcă sălile...
            </p>
          </div>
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

  // Empty state is now handled in the main render flow below

  return (
    <div
      style={{
        minHeight: "100vh",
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

      {showPopup && (
        <PopupNotification message={popupMessage} type={popupType} duration={5000} onClose={handleClosePopup} />
      )}

      <div style={{ padding: "2rem 1rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {/* Header */}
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
                🏢
              </div>
            </div>
            <h1
              style={{
                fontSize: "3rem",
                fontWeight: "bold",
                color: "white",
                marginBottom: "0.5rem",
                margin: "0 0 0.5rem 0",
              }}
            >
              Lista Sălilor Disponibile
            </h1>
            <p
              style={{
                color: "rgba(255,255,255,0.8)",
                fontSize: "1.125rem",
                margin: 0,
              }}
            >
              Descoperă sălile noastre și găsește locația perfectă pentru evenimentul tău
            </p>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                backgroundColor: "rgba(255,255,255,0.1)",
                padding: "0.5rem 1rem",
                borderRadius: "20px",
                marginTop: "1rem",
                color: "white",
                fontSize: "0.875rem",
              }}
            >
              <span>📊</span>
              {saliFiltrate.length} {saliFiltrate.length === 1 ? "sală disponibilă" : "săli disponibile"}
            </div>
          </div>

          {/* Secțiunea de filtre */}
          <div
            style={{
              backgroundColor: "rgba(255,255,255,0.95)",
              borderRadius: "16px",
              padding: "1.5rem",
              marginBottom: "2rem",
              boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
              backdropFilter: "blur(10px)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "1rem",
              }}
            >
              <h3
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "bold",
                  color: "#1e293b",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                🔍 Filtrează sălile
              </h3>
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    style={{
                      backgroundColor: "#ef4444",
                      color: "white",
                      border: "none",
                      padding: "0.5rem 1rem",
                      borderRadius: "8px",
                      fontSize: "0.875rem",
                      cursor: "pointer",
                      transition: "background-color 0.2s ease",
                    }}
                    onMouseOver={(e) => (e.target.style.backgroundColor = "#dc2626")}
                    onMouseOut={(e) => (e.target.style.backgroundColor = "#ef4444")}
                  >
                    ✕ Șterge filtrele
                  </button>
                )}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  style={{
                    backgroundColor: showFilters ? "#667eea" : "rgba(102, 126, 234, 0.1)",
                    color: showFilters ? "white" : "#667eea",
                    border: "1px solid #667eea",
                    padding: "0.5rem 1rem",
                    borderRadius: "8px",
                    fontSize: "0.875rem",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    display: "block",
                  }}
                  className="md:hidden"
                >
                  {showFilters ? "Ascunde" : "Arată"} filtrele
                </button>
              </div>
            </div>

            <div
              style={{
                display: showFilters ? "grid" : "none",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "1rem",
                alignItems: "end",
              }}
              className="md:!grid"
            >
              {/* Filtru căutare text */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label
                  htmlFor="searchText"
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "0.5rem",
                  }}
                >
                  🔍 Caută după nume sau descriere
                </label>
                <input
                  id="searchText"
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Introdu numele sălii sau cuvinte din descriere..."
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    transition: "border-color 0.2s ease",
                    height: "48px",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#667eea")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                />
              </div>

              {/* Filtru dată */}
              <div>
                <label
                  htmlFor="zi"
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "0.5rem",
                  }}
                >
                  📅 Data evenimentului
                </label>
                <input
                  id="zi"
                  type="date"
                  value={zi}
                  onChange={(e) => setZi(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    transition: "border-color 0.2s ease",
                    height: "48px",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#667eea")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                />
              </div>

              {/* Filtru oră început */}
              <div>
                <label
                  htmlFor="oraStart"
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "0.5rem",
                  }}
                >
                  ⏰ Ora de început
                </label>
                <input
                  id="oraStart"
                  type="time"
                  value={oraStart}
                  onChange={(e) => setOraStart(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    transition: "border-color 0.2s ease",
                    height: "48px",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#667eea")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                />
              </div>

              {/* Filtru oră sfârșit */}
              <div>
                <label
                  htmlFor="oraEnd"
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "0.5rem",
                  }}
                >
                  ⏰ Ora de sfârșit
                </label>
                <input
                  id="oraEnd"
                  type="time"
                  value={oraEnd}
                  onChange={(e) => setOraEnd(e.target.value)}
                  min={oraStart}
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    transition: "border-color 0.2s ease",
                    height: "48px",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#667eea")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                />
              </div>

              {/* Filtru capacitate */}
              <div>
                <label
                  htmlFor="minCap"
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "0.5rem",
                  }}
                >
                  👥 Capacitate minimă
                </label>
                <input
                  id="minCap"
                  type="number"
                  min="1"
                  value={minCapacitate}
                  onChange={(e) => setMinCapacitate(e.target.value)}
                  placeholder="ex: 20 persoane"
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    transition: "border-color 0.2s ease",
                    height: "48px",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#667eea")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                />
              </div>
            </div>

            {/* Afișare filtre active */}
            {hasActiveFilters && (
              <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid #e5e7eb" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
                  <span style={{ fontSize: "0.875rem", color: "#6b7280", fontWeight: "500" }}>Filtre active:</span>
                  {zi && (
                    <span
                      style={{
                        backgroundColor: "#dbeafe",
                        color: "#1e40af",
                        padding: "0.25rem 0.75rem",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: "500",
                      }}
                    >
                      📅 {new Date(zi).toLocaleDateString("ro-RO")}
                    </span>
                  )}
                  {oraStart && (
                    <span
                      style={{
                        backgroundColor: "#dcfce7",
                        color: "#166534",
                        padding: "0.25rem 0.75rem",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: "500",
                      }}
                    >
                      ⏰ De la {oraStart}
                    </span>
                  )}
                  {oraEnd && (
                    <span
                      style={{
                        backgroundColor: "#dcfce7",
                        color: "#166534",
                        padding: "0.25rem 0.75rem",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: "500",
                      }}
                    >
                      ⏰ Până la {oraEnd}
                    </span>
                  )}
                  {minCapacitate && (
                    <span
                      style={{
                        backgroundColor: "#fce7f3",
                        color: "#be185d",
                        padding: "0.25rem 0.75rem",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: "500",
                      }}
                    >
                      👥 Min. {minCapacitate} locuri
                    </span>
                  )}
                  {searchText && (
                    <span
                      style={{
                        backgroundColor: "#f3e8ff",
                        color: "#7c3aed",
                        padding: "0.25rem 0.75rem",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: "500",
                      }}
                    >
                      🔍 "{searchText}"
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {saliFiltrate.length === 0 && (
            <div
              style={{
                // Stilizare copiată din MyReservations.jsx
                background: "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(10px)",
                borderRadius: "20px",
                padding: "4rem 2rem",
                textAlign: "center",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
              }}
            >
              <div style={{ fontSize: "4rem", marginBottom: "1.5rem" }}>{hasActiveFilters ? "🔍" : "🏢"}</div>
              <h3
                style={{
                  // Stilizare titlu din MyReservations.jsx
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  color: "white",
                  marginBottom: "1rem",
                  margin: "0 0 1rem 0",
                }}
              >
                {hasActiveFilters ? "Nu s-au găsit săli" : "Nu există săli disponibile"}
              </h3>
              <p
                style={{
                  // Stilizare paragraf din MyReservations.jsx
                  color: "rgba(255, 255, 255, 0.8)",
                  fontSize: "1rem",
                  marginBottom: "2rem",
                  margin: "0 0 2rem 0",
                }}
              >
                {hasActiveFilters
                  ? "Nu există săli care să corespundă criteriilor de filtrare selectate."
                  : "Momentan nu sunt înregistrate săli în sistem."}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  style={{
                    // Stilizare buton din MyReservations.jsx
                    padding: "0.75rem 2rem",
                    background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "1rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                  }}
                  onMouseOver={(e) => {
                    e.target.style.transform = "translateY(-2px)"
                    e.target.style.boxShadow = "0 8px 20px rgba(59, 130, 246, 0.4)"
                  }}
                  onMouseOut={(e) => {
                    e.target.style.transform = "translateY(0)"
                    e.target.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.3)"
                  }}
                >
                  Șterge toate filtrele
                </button>
              )}
            </div>
          )}

          {/* Săli Grid */}
          {saliFiltrate.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
                gap: "2rem",
              }}
            >
              {saliFiltrate.map((sala) => (
                <SalaCard
                  key={sala.id}
                  sala={sala}
                  zi={zi}
                  oraStart={oraStart}
                  oraEnd={oraEnd}
                  navigate={navigate}
                  openImageModal={openImageModal}
                  triggerPopup={triggerPopup}
                  isAdmin={isAdmin}
                  onEdit={handleEditSala}
                  onDelete={handleDeleteSala}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && selectedSala && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            backdropFilter: "blur(10px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
          onClick={() => setShowEditModal(false)}
        >
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "2rem",
              maxWidth: "500px",
              width: "100%",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "bold",
                color: "#1f2937",
                marginBottom: "1.5rem",
                margin: "0 0 1.5rem 0",
                textAlign: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
              }}
            >
              ✏️ Editează Sala
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "0.5rem",
                  }}
                >
                  🏢 Nume sală
                </label>
                <input
                  type="text"
                  value={editFormData.nume}
                  onChange={(e) => setEditFormData({ ...editFormData, nume: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "0.5rem",
                  }}
                >
                  📝 Descriere
                </label>
                <textarea
                  value={editFormData.descriere}
                  onChange={(e) => setEditFormData({ ...editFormData, descriere: e.target.value })}
                  rows="3"
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    resize: "vertical",
                    fontFamily: "inherit",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "0.5rem",
                  }}
                >
                  👥 Capacitate
                </label>
                <input
                  type="number"
                  min="1"
                  value={editFormData.capacitate}
                  onChange={(e) => setEditFormData({ ...editFormData, capacitate: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.875rem",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "0.5rem",
                  }}
                >
                  📍 Adresă
                </label>
                <input
                  type="text"
                  value={editFormData.adresa}
                  onChange={(e) => setEditFormData({ ...editFormData, adresa: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: "1rem",
                marginTop: "2rem",
              }}
            >
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setSelectedSala(null)
                }}
                style={{
                  flex: 1,
                  padding: "0.75rem",
                  background: "rgba(156, 163, 175, 0.2)",
                  color: "#374151",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "1rem",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
              >
                Anulează
              </button>
              <button
                onClick={submitEditSala}
                disabled={loadingAction}
                style={{
                  flex: 1,
                  padding: "0.75rem",
                  background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "1rem",
                  fontWeight: "600",
                  cursor: loadingAction ? "not-allowed" : "pointer",
                  opacity: loadingAction ? 0.6 : 1,
                }}
              >
                {loadingAction ? "Se salvează..." : "Salvează"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && selectedSala && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.7)",
            backdropFilter: "blur(10px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
          onClick={() => setShowDeleteModal(false)}
        >
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "2rem",
              maxWidth: "400px",
              width: "100%",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
              textAlign: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                fontSize: "3rem",
                marginBottom: "1rem",
              }}
            >
              ⚠️
            </div>

            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "bold",
                color: "#1f2937",
                marginBottom: "1rem",
                margin: "0 0 1rem 0",
              }}
            >
              Șterge Sala
            </h2>

            <p
              style={{
                color: "#6b7280",
                marginBottom: "1rem",
                margin: "0 0 1rem 0",
              }}
            >
              Ești sigur că vrei să ștergi această sală?
            </p>

            <div
              style={{
                background: "rgba(239, 68, 68, 0.1)",
                padding: "1rem",
                borderRadius: "8px",
                marginBottom: "2rem",
                border: "1px solid rgba(239, 68, 68, 0.2)",
              }}
            >
              <div style={{ fontSize: "0.875rem", color: "#1f2937", fontWeight: "500" }}>
                <div>🏛️ {selectedSala.nume}</div>
                <div>👥 {selectedSala.capacitate} locuri</div>
                <div>📍 {selectedSala.adresa}</div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: "1rem",
              }}
            >
              <button
                onClick={() => {
                  setShowDeleteModal(false)
                  setSelectedSala(null)
                }}
                style={{
                  flex: 1,
                  padding: "0.75rem",
                  background: "rgba(156, 163, 175, 0.2)",
                  color: "#374151",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "1rem",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
              >
                Nu, păstrează
              </button>
              <button
                onClick={submitDeleteSala}
                disabled={loadingAction}
                style={{
                  flex: 1,
                  padding: "0.75rem",
                  background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "1rem",
                  fontWeight: "600",
                  cursor: loadingAction ? "not-allowed" : "pointer",
                  opacity: loadingAction ? 0.6 : 1,
                }}
              >
                {loadingAction ? "Se șterge..." : "Da, șterge"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {selectedImage && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "2rem",
          }}
          onClick={closeImageModal}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              navigateImage(1)
            } else if (e.key === "ArrowLeft") {
              navigateImage(-1)
            } else if (e.key === "Escape") {
              closeImageModal()
            }
          }}
          tabIndex={0}
          ref={(el) => {
            if (el) el.focus()
          }}
        >
          <div
            style={{
              position: "relative",
              maxWidth: "95vw", // Increased from 90vw
              maxHeight: "95vh", // Increased from 90vh
              userSelect: "none",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage.src || "/placeholder.svg"}
              alt={selectedImage.alt}
              style={{
                maxWidth: "95vw", // Increased significantly
                maxHeight: "95vh", // Increased significantly
                minWidth: "600px", // Added minimum width
                minHeight: "400px", // Added minimum height
                objectFit: "contain",
                borderRadius: "8px",
                cursor: "grab",
              }}
              onMouseDown={(e) => {
                e.preventDefault()
                const startX = e.clientX

                const onMouseMove = (moveEvent) => {
                  const deltaX = moveEvent.clientX - startX
                  if (Math.abs(deltaX) > 100) {
                    if (deltaX > 0) {
                      navigateImage(-1)
                    } else {
                      navigateImage(1)
                    }
                    document.removeEventListener("mousemove", onMouseMove)
                    document.removeEventListener("mouseup", onMouseUp)
                  }
                }

                const onMouseUp = () => {
                  document.removeEventListener("mousemove", onMouseMove)
                  document.removeEventListener("mouseup", onMouseUp)
                }

                document.addEventListener("mousemove", onMouseMove)
                document.addEventListener("mouseup", onMouseUp)
              }}
            />

            {/* Navigation buttons */}
            {selectedImage.allImages && selectedImage.allImages.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    navigateImage(-1)
                  }}
                  style={{
                    position: "absolute",
                    left: "-80px", // Moved further left from -60px
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "60px", // Increased from 50px
                    height: "60px", // Increased from 50px
                    borderRadius: "50%",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    border: "none",
                    fontSize: "2rem", // Increased from 1.5rem
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    transition: "background-color 0.2s ease",
                  }}
                  onMouseOver={(e) => {
                    e.target.style.backgroundColor = "rgba(255,255,255,0.3)"
                  }}
                  onMouseOut={(e) => {
                    e.target.style.backgroundColor = "rgba(255,255,255,0.2)"
                  }}
                >
                  ←
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    navigateImage(1)
                  }}
                  style={{
                    position: "absolute",
                    right: "-80px", 
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "60px", 
                    height: "60px",
                    borderRadius: "50%",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    border: "none",
                    fontSize: "2rem", 
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    transition: "background-color 0.2s ease",
                  }}
                  onMouseOver={(e) => {
                    e.target.style.backgroundColor = "rgba(255,255,255,0.3)"
                  }}
                  onMouseOut={(e) => {
                    e.target.style.backgroundColor = "rgba(255,255,255,0.2)"
                  }}
                >
                  →
                </button>
              </>
            )}

            {/* Image counter */}
            {selectedImage.allImages && selectedImage.allImages.length > 1 && (
              <div
                style={{
                  position: "absolute",
                  bottom: "-40px", 
                  left: "50%",
                  transform: "translateX(-50%)",
                  backgroundColor: "rgba(255,255,255,0.2)",
                  color: "white",
                  padding: "6px 16px", 
                  borderRadius: "16px", 
                  fontSize: "1rem", 
                }}
              >
                {selectedImage.index + 1} / {selectedImage.allImages.length}
              </div>
            )}

            <button
              onClick={closeImageModal}
              style={{
                position: "absolute",
                top: "-30px",
                right: "-30px",
                width: "50px", 
                height: "50px", 
                borderRadius: "50%",
                backgroundColor: "white",
                border: "none",
                fontSize: "1.8rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              }}
            >
              ✕
            </button>
          </div>
        </div>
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
        @media (max-width: 768px) {
          .md\\:!grid {
            display: grid !important;
          }
          .md\\:hidden {
            display: none;
          }
        }
      `}</style>
    </div>
  )
}

function SalaCard({ sala, zi, oraStart, oraEnd, navigate, openImageModal, triggerPopup, isAdmin, onEdit, onDelete }) {
  const [showAdminDropdown, setShowAdminDropdown] = useState(false)

  return (
    <div
      style={{
        backgroundColor: "rgba(255,255,255,0.95)",
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
        backdropFilter: "blur(10px)",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        position: "relative",
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)"
        e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,0.15)"
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = "translateY(0)"
        e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.1)"
      }}
    >
      {/* Indicator de disponibilitate */}
      {zi && oraStart && oraEnd && (
        <div
          style={{
            position: "absolute",
            top: "1rem",
            right: isAdmin ? "3.5rem" : "1rem",
            zIndex: 10,
            backgroundColor: "#10b981",
            color: "white",
            padding: "0.25rem 0.75rem",
            borderRadius: "12px",
            fontSize: "0.75rem",
            fontWeight: "500",
            display: "flex",
            alignItems: "center",
            gap: "0.25rem",
          }}
        >
          ✅ Disponibilă
        </div>
      )}

      {/* Butoane Admin */}
      {isAdmin && (
        <div
          style={{
            position: "absolute",
            top: "1rem",
            right: "1rem",
            zIndex: 20,
          }}
        >
          <button
            onClick={() => setShowAdminDropdown(!showAdminDropdown)}
            style={{
              width: "32px",
              height: "32px",
              background: "rgba(107, 114, 128, 0.9)",
              color: "white",
              border: "none",
              borderRadius: "50%",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "16px",
              transition: "all 0.3s ease",
              backdropFilter: "blur(10px)",
            }}
            onMouseOver={(e) => {
              e.target.style.background = "rgba(75, 85, 99, 0.9)"
              e.target.style.transform = "scale(1.1)"
            }}
            onMouseOut={(e) => {
              e.target.style.background = "rgba(107, 114, 128, 0.9)"
              e.target.style.transform = "scale(1)"
            }}
          >
            ⋮
          </button>

          {/* Dropdown Admin */}
          {showAdminDropdown && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                right: "0",
                marginTop: "0.5rem",
                background: "white",
                borderRadius: "12px",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
                border: "1px solid rgba(0, 0, 0, 0.1)",
                overflow: "hidden",
                zIndex: 30,
                minWidth: "150px",
              }}
            >
              <button
                onClick={() => {
                  onEdit(sala)
                  setShowAdminDropdown(false)
                }}
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem",
                  background: "transparent",
                  border: "none",
                  textAlign: "left",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  color: "#374151",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  transition: "background-color 0.2s ease",
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = "#f3f4f6"
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = "transparent"
                }}
              >
                ✏️ Editează
              </button>
              <button
                onClick={() => {
                  onDelete(sala)
                  setShowAdminDropdown(false)
                }}
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem",
                  background: "transparent",
                  border: "none",
                  textAlign: "left",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  color: "#dc2626",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  transition: "background-color 0.2s ease",
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = "#fef2f2"
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = "transparent"
                }}
              >
                🗑️ Șterge
              </button>
            </div>
          )}
        </div>
      )}

      {/* Header Card */}
      <div
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          padding: "1.5rem",
          color: "white",
        }}
      >
        <h2
          style={{
            fontSize: "1.5rem",
            fontWeight: "bold",
            marginBottom: "0.5rem",
            margin: "0 0 0.5rem 0",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            paddingRight: isAdmin ? "3rem" : "0",
          }}
        >
          🏛️ {sala.nume}
        </h2>
        <p
          style={{
            opacity: 0.9,
            fontSize: "1rem",
            margin: 0,
            lineHeight: "1.5",
          }}
        >
          {sala.descriere}
        </p>
      </div>

      {/* Content */}
      <div style={{ padding: "1.5rem" }}>
        {/* Info Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "1rem",
            marginBottom: "1.5rem",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.75rem",
              backgroundColor: "#f8fafc",
              borderRadius: "8px",
            }}
          >
            <span style={{ fontSize: "1.25rem" }}>👥</span>
            <div>
              <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "500" }}>CAPACITATE</div>
              <div style={{ fontSize: "1rem", fontWeight: "bold", color: "#1e293b" }}>{sala.capacitate} locuri</div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.75rem",
              backgroundColor: "#f8fafc",
              borderRadius: "8px",
            }}
          >
            <span style={{ fontSize: "1.25rem" }}>📍</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "500" }}>LOCAȚIE</div>
              <div
                style={{
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  color: "#1e293b",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {sala.adresa}
              </div>
            </div>
          </div>
        </div>

        {/* Google Maps */}
        {sala.linkMaps && (
          <div style={{ marginBottom: "1.5rem" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "0.75rem",
              }}
            >
              <h3
                style={{
                  fontSize: "1rem",
                  fontWeight: "bold",
                  color: "#1e293b",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                🗺️ Localizare
              </h3>
              <a
                href={sala.urlMaps}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: "0.875rem",
                  color: "#667eea",
                  textDecoration: "none",
                  fontWeight: "500",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.25rem",
                  padding: "0.25rem 0.5rem",
                  borderRadius: "4px",
                  transition: "background-color 0.2s ease",
                }}
                onMouseOver={(e) => (e.target.style.backgroundColor = "#f1f5f9")}
                onMouseOut={(e) => (e.target.style.backgroundColor = "transparent")}
              >
                Deschide în Maps 🔗
              </a>
            </div>
            <div
              style={{
                borderRadius: "8px",
                overflow: "hidden",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
              }}
            >
              <iframe
                src={`https://www.google.com/maps/embed/v1/place?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(sala.adresa)}`}
                width="100%"
                height="200"
                style={{ border: 0 }}
                allowFullScreen=""
              ></iframe>
            </div>
          </div>
        )}

        {/* Images Gallery */}
        {sala.imagini && sala.imagini.length > 0 && (
          <div style={{ marginBottom: "1.5rem" }}>
            <h3
              style={{
                fontSize: "1rem",
                fontWeight: "bold",
                color: "#1e293b",
                marginBottom: "0.75rem",
                margin: "0 0 0.75rem 0",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              🖼️ Galerie foto ({sala.imagini.length})
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                gap: "0.5rem",
              }}
            >
              {sala.imagini.map((caleImagine, index) => (
                <div key={index} style={{ position: "relative" }}>
                  <img
                    src={`${import.meta.env.VITE_API_URL.replace("/api", "")}/${caleImagine}`}
                    alt={`Imagine ${sala.nume} ${index + 1}`}
                    style={{
                      width: "100%",
                      height: "100px",
                      objectFit: "cover",
                      borderRadius: "6px",
                      cursor: "pointer",
                      transition: "transform 0.2s ease, box-shadow 0.2s ease",
                    }}
                    onMouseOver={(e) => {
                      e.target.style.transform = "scale(1.05)"
                      e.target.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)"
                    }}
                    onMouseOut={(e) => {
                      e.target.style.transform = "scale(1)"
                      e.target.style.boxShadow = "none"
                    }}
                    onClick={() =>
                      openImageModal(
                        `${import.meta.env.VITE_API_URL.replace("/api", "")}/${caleImagine}`,
                        sala.nume,
                        index,
                        sala.imagini,
                      )
                    }
                    onError={(e) => {
                      e.target.style.display = "none"
                    }}
                  />
                  {index === 7 && sala.imagini.length > 8 && (
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: "rgba(0,0,0,0.7)",
                        borderRadius: "6px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        fontSize: "0.875rem",
                        fontWeight: "bold",
                        cursor: "pointer",
                      }}
                    >
                      +{sala.imagini.length - 8}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BUTON REZERVĂ */}
        <div style={{ textAlign: "center" }}>
          <button
            onClick={() => navigate(`/rezervare/${sala.id}`)}
            style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              padding: "0.75rem 1.5rem",
              border: "none",
              borderRadius: "10px",
              fontSize: "1rem",
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              transition: "transform .15s ease, box-shadow .15s ease",
              width: "100%",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)"
              e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,0,0,0.20)"
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0)"
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)"
            }}
          >
            🗓️ Rezervă această sală
          </button>
        </div>
      </div>
    </div>
  )
}
