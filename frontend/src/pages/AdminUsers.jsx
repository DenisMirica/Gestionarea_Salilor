"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"
import { useAuth } from "../../context/authcontext"
import PopupNotification from "../components/popup-notification"

export default function Admin() {
  const { user } = useAuth()
  const isAdmin = user?.rol === "Admin" || user.Rol === "Admin"

  const [rezervari, setRezervari] = useState([])
  const [utilizatori, setUtilizatori] = useState([])
  const [rezervariFiltrate, setRezervariFilrate] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [filtreActive, setFiltreActive] = useState(false)
  const [filtruData, setFiltruData] = useState("")
  const [filtruDescriere, setFiltruDescriere] = useState("")
  const [filtruTelefon, setFiltruTelefon] = useState("")
  const [filtruStatus, setFiltruStatus] = useState("toate")

  // Modal states
  const [showEditModal, setShowEditModal] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [showReactivateModal, setShowReactivateModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedRezervare, setSelectedRezervare] = useState(null)
  const [openDropdown, setOpenDropdown] = useState(null)

  // Form states
  const [formData, setFormData] = useState({
    dataStart: "",
    dataEnd: "",
  })
  const [loadingAction, setLoadingAction] = useState(false)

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

  // Verifică dacă utilizatorul este admin
  useEffect(() => {
    if (!isAdmin) {
      triggerPopup("❌ Nu ai permisiuni de administrator pentru a accesa această pagină.", "error")
      window.location.href = "/dashboard"
      return
    }
  }, [isAdmin])

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch toate rezervările și utilizatorii
        const [rezervariRes, utilizatoriRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_URL}/Rezervare/all`, {
            withCredentials: true,
          }),
          axios.get(`${import.meta.env.VITE_API_URL}/User`, {
            withCredentials: true,
          }),
        ])

        setRezervari(rezervariRes.data)
        setUtilizatori(utilizatoriRes.data)
        setError(null)
      } catch (err) {
        console.error("Eroare la încărcarea datelor", err)
        setError("Nu s-au putut încărca datele. Te rugăm să încerci din nou.")
      } finally {
        setLoading(false)
      }
    }

    if (isAdmin) {
      fetchData()
    }
  }, [isAdmin])

  // Funcție pentru a găsi utilizatorul unei rezervări
  const getUserForReservation = (rezervare) => {
    const userId = rezervare.userId || rezervare.UserId || rezervare.utilizatorId
    return utilizatori.find((u) => u.id === userId) || {}
  }

  // Aplicarea filtrelor
  useEffect(() => {
    let rezultat = [...rezervari]

    // Filtru după dată
    if (filtruData) {
      rezultat = rezultat.filter((r) => {
        const dataStart = new Date(r.dataStart ?? r.datastart ?? r.DataStart)
        const dataFiltru = new Date(filtruData)
        return dataStart.toDateString() === dataFiltru.toDateString()
      })
    }

    // Filtru după descriere/nume sală
    if (filtruDescriere) {
      rezultat = rezultat.filter((r) => {
        const descriere = r.sala?.descriere || ""
        const nume = r.sala?.nume || ""
        return (
          descriere.toLowerCase().includes(filtruDescriere.toLowerCase()) ||
          nume.toLowerCase().includes(filtruDescriere.toLowerCase())
        )
      })
    }

    // Filtru după telefon utilizator
    if (filtruTelefon) {
      rezultat = rezultat.filter((r) => {
        const user = getUserForReservation(r)
        const telefon = user.telefon || user.Telefon || ""
        return telefon.toLowerCase().includes(filtruTelefon.toLowerCase())
      })
    }

    // Filtru după status
    if (filtruStatus !== "toate") {
      rezultat = rezultat.filter((r) => {
        const status = getReservationStatus(r)
        return status.key === filtruStatus
      })
    }

    setRezervariFilrate(rezultat)
  }, [rezervari, utilizatori, filtruData, filtruDescriere, filtruTelefon, filtruStatus])

  const fmt = (iso) => {
    if (!iso) return "Data necunoscută"

    try {
      const options = {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: true,
      }

      return new Date(iso + "Z").toLocaleString("ro-RO", options)
    } catch (e) {
      return "Data invalidă"
    }
  }

  const returnPDF = async (rezervare) => {
    triggerPopup("⏳ Se generează PDF-ul...", "info", 0)
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/Rezervare/export/${rezervare.id}`, {
        withCredentials: true,
        responseType: "blob",
      })

      const blob = new Blob([response.data], { type: "application/pdf" })
      const url = window.URL.createObjectURL(blob)

      const link = document.createElement("a")
      link.href = url
      link.download = `rezervare-${rezervare.id}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      triggerPopup("✅ PDF-ul a fost descărcat cu succes!", "success")
    } catch (e) {
      console.error("Eroare la generarea PDF-ului", e)
      const errorMessage = e.response?.data?.message || e.message || "A apărut o eroare necunoscută."
      triggerPopup(`❌ Eroare la generarea PDF-ului: ${errorMessage}`, "error")
    }
  }

  const getReservationStatus = (rezervare) => {
    if (!rezervare) return { key: "necunoscut", text: "Necunoscut", bg: "rgba(156, 163, 175, 0.8)" }


    // Verifică dacă rezervarea este anulată prin status - ROȘU
    if (rezervare.status === "Anulata" || rezervare.Status === "Anulata" || rezervare.anulata || rezervare.Anulata) {
      return { key: "anulate", text: "Anulată", bg: "rgba(239, 68, 68, 0.8)" }
    }

    // Dacă rezervat = true (sau nu este setat explicit ca false), verifică data
    const now = new Date()
    const endDate = new Date((rezervare.dataEnd ?? rezervare.dataend ?? rezervare.DataEnd) + "Z")

    if (endDate < now) {
      return { key: "finalizate", text: "Finalizată", bg: "rgba(156, 163, 175, 0.8)" }
    } else {
      return { key: "active", text: "Activă", bg: "rgba(34, 197, 94, 0.8)" }
    }
  }

  // Verifică conflictele pentru reactivare
  const checkConflictsForReactivation = async (rezervare) => {
    try {
      const startDateTime = new Date(rezervare.dataStart ?? rezervare.datastart ?? rezervare.DataStart)
      const endDateTime = new Date(rezervare.dataEnd ?? rezervare.dataend ?? rezervare.DataEnd)

      const conflicte = rezervari.filter((r) => {
        // Nu verifica conflicte cu ea însăși
        if (r.id === rezervare.id) return false

        // Nu verifica conflicte cu rezervări anulate prin status
        if (r.status === "Anulata" || r.Status === "Anulata" || r.anulata || r.Anulata) return false

        // Nu verifica conflicte cu rezervări anulate prin câmpul rezervat
        if (r.rezervat === false) return false

        // Verifică dacă sunt pentru aceeași sală
        if ((r.salaId || r.SalaId) !== (rezervare.salaId || rezervare.SalaId)) return false

        const existingStart = new Date((r.dataStart || r.datastart || r.DataStart) + "Z")
        const existingEnd = new Date((r.dataEnd || r.dataend || r.DataEnd) + "Z")

        return startDateTime < existingEnd && endDateTime > existingStart
      })

      return conflicte
    } catch (error) {
      console.error("Eroare la verificarea conflictelor:", error)
      return []
    }
  }

  // CRUD Functions
  const handleEditRezervare = async () => {
    setLoadingAction(true)
    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/Rezervare/${selectedRezervare.id}`,
        {
          DataStart: new Date(formData.dataStart).toISOString(),
          DataEnd: new Date(formData.dataEnd).toISOString(),
        },
        { withCredentials: true },
      )

      // Reîncarcă rezervările
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/Rezervare/all`, { withCredentials: true })
      setRezervari(response.data)

      setShowEditModal(false)
      setSelectedRezervare(null)
      setFormData({ dataStart: "", dataEnd: "" })
      triggerPopup("✅ Rezervarea a fost modificată cu succes!", "success")
    } catch (err) {
      triggerPopup("❌ Eroare la modificarea rezervării", "error")
    } finally {
      setLoadingAction(false)
    }
  }

  const handleCancelRezervare = async () => {
    setLoadingAction(true)
    triggerPopup("⏳ Se anulează rezervarea...", "info", 0)

    try {
      // Folosește endpoint-ul specific pentru setarea rezervat = false
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/Rezervare/setrezervat/${selectedRezervare.id}`,
        {},
        { withCredentials: true },
      )

      const refreshResponse = await axios.get(`${import.meta.env.VITE_API_URL}/Rezervare/all`, {
        withCredentials: true,
      })
      setRezervari(refreshResponse.data)

      setShowCancelModal(false)
      setSelectedRezervare(null)
      triggerPopup("✅ Rezervarea a fost anulată cu succes!", "success")
    } catch (err) {
      console.error("Eroare la anularea rezervării:", err)
      const errorMessage = err.response?.data?.message || err.message || "Eroare necunoscută"
      triggerPopup(`❌ Eroare la anularea rezervării: ${errorMessage}`, "error")
    } finally {
      setLoadingAction(false)
    }
  }

  const handleReactivateRezervareWithEndpoint = async () => {
    setLoadingAction(true)
    triggerPopup("⏳ Se verifică disponibilitatea...", "info", 0)

    try {
      const conflicte = await checkConflictsForReactivation(selectedRezervare)

      if (conflicte.length > 0) {
        triggerPopup(
          `❌ Nu se poate reactiva rezervarea! Există ${conflicte.length} rezervare(i) care se suprapun cu acest interval.`,
          "error",
        )
        setLoadingAction(false)
        return
      }

      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/Rezervare/${selectedRezervare.id}`,
        {
          ...selectedRezervare,
          rezervat: true,
        },
        { withCredentials: true },
      )

      // Reîncarcă rezervările
      const refreshResponse = await axios.get(`${import.meta.env.VITE_API_URL}/Rezervare/all`, {
        withCredentials: true,
      })
      setRezervari(refreshResponse.data)

      setShowReactivateModal(false)
      setSelectedRezervare(null)
      triggerPopup("✅ Rezervarea a fost reactivată cu succes!", "success")
    } catch (err) {
      console.error("Eroare la reactivarea rezervării:", err)
      const errorMessage = err.response?.data?.message || err.message || "Eroare necunoscută"
      triggerPopup(`❌ Eroare la reactivarea rezervării: ${errorMessage}`, "error")
    } finally {
      setLoadingAction(false)
    }
  }

  const handleDeleteRezervare = async () => {
    setLoadingAction(true)
    triggerPopup("⏳ Se șterge rezervarea...", "info", 0)

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/Rezervare/${selectedRezervare.id}`, {
        withCredentials: true,
      })

      // Elimină rezervarea din listă
      const updatedRezervari = rezervari.filter((r) => r.id !== selectedRezervare.id)
      setRezervari(updatedRezervari)

      setShowDeleteModal(false)
      setSelectedRezervare(null)
      triggerPopup("✅ Rezervarea a fost ștearsă definitiv!", "success")
    } catch (err) {
      console.error("Eroare la ștergerea rezervării:", err)
      const errorMessage = err.response?.data?.message || err.message || "Eroare necunoscută"
      triggerPopup(`❌ Eroare la ștergerea rezervării: ${errorMessage}`, "error")
    } finally {
      setLoadingAction(false)
    }
  }

  const addHoursToDate = (dateString, hoursToAdd) => {
    if (!dateString) {
      return ""
    }

    const date = new Date(dateString)
    date.setHours(date.getHours() + hoursToAdd)

    const pad = (num) => String(num).padStart(2, "0")

    const formattedDate =
      `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
      `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`

    return formattedDate
  }

  const openEditModal = (rezervare) => {
    setSelectedRezervare(rezervare)
    setFormData({
      dataStart: addHoursToDate(rezervare.dataStart, 3),
      dataEnd: addHoursToDate(rezervare.dataEnd, 3),
    })
    setShowEditModal(true)
    setOpenDropdown(null)
  }

  const openCancelModal = (rezervare) => {
    setSelectedRezervare(rezervare)
    setShowCancelModal(true)
    setOpenDropdown(null)
  }

  const openReactivateModal = (rezervare) => {
    setSelectedRezervare(rezervare)
    setShowReactivateModal(true)
    setOpenDropdown(null)
  }

  const openDeleteModal = (rezervare) => {
    setSelectedRezervare(rezervare)
    setShowDeleteModal(true)
    setOpenDropdown(null)
  }

  const clearFilters = () => {
    setFiltruData("")
    setFiltruDescriere("")
    setFiltruTelefon("")
    setFiltruStatus("toate")
    triggerPopup("✅ Filtrele au fost resetate!", "success", 3000)
  }

  const hasActiveFilters = filtruData || filtruDescriere || filtruTelefon || filtruStatus !== "toate"

  if (!isAdmin) {
    return null // Componenta se va redirecta automat
  }

  if (loading) {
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
        <Navbar />
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
          }}
        >
          <div
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(10px)",
              borderRadius: "20px",
              padding: "3rem",
              textAlign: "center",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
            }}
          >
            <div
              style={{
                width: "60px",
                height: "60px",
                border: "4px solid rgba(255, 255, 255, 0.3)",
                borderTop: "4px solid white",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 1rem",
              }}
            ></div>
            <p
              style={{
                color: "white",
                fontSize: "1.125rem",
                fontWeight: "500",
              }}
            >
              Se încarcă rezervările...
            </p>
          </div>
        </div>
        <Footer />
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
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
        <PopupNotification message={popupMessage} type={popupType} duration={5000} onClose={handleClosePopup} />
      )}

      {/* Header Section */}
      <div
        style={{
          position: "relative",
          padding: "3rem 1rem 2rem",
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
                width: "70px",
                height: "70px",
                backgroundColor: "rgba(255,255,255,0.2)",
                borderRadius: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "36px",
              }}
            >
              👨‍💼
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
            Panou Administrator
          </h1>
          <p
            style={{
              fontSize: "1.125rem",
              color: "rgba(255,255,255,0.8)",
              maxWidth: "500px",
              margin: "0 auto 1rem 0",
            }}
          >
            Gestionează toate rezervările din sistem
          </p>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              backgroundColor: "rgba(255,255,255,0.1)",
              padding: "0.5rem 1rem",
              borderRadius: "20px",
              color: "white",
              fontSize: "0.875rem",
            }}
          >
            <span>📊</span>
            {rezervariFiltrate.length} {rezervariFiltrate.length === 1 ? "rezervare găsită" : "rezervări găsite"}
          </div>
        </div>
      </div>

      {/* Secțiunea de filtre */}
      <div style={{ padding: "2rem 1rem 0" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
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
                🔍 Filtrează rezervările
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
                  onClick={() => setFiltreActive(!filtreActive)}
                  style={{
                    backgroundColor: filtreActive ? "#667eea" : "rgba(102, 126, 234, 0.1)",
                    color: filtreActive ? "white" : "#667eea",
                    border: "1px solid #667eea",
                    padding: "0.5rem 1rem",
                    borderRadius: "8px",
                    fontSize: "0.875rem",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  {filtreActive ? "Ascunde" : "Arată"} filtrele
                </button>
              </div>
            </div>

            {filtreActive && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "1rem",
                  alignItems: "end",
                }}
              >
                {/* Filtru căutare sală */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.875rem",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "0.5rem",
                    }}
                  >
                    🔍 Caută după nume sală sau descriere
                  </label>
                  <input
                    type="text"
                    value={filtruDescriere}
                    onChange={(e) => setFiltruDescriere(e.target.value)}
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
                    style={{
                      display: "block",
                      fontSize: "0.875rem",
                      fontWeight: "500",
                      color: "#374151",
                      marginBottom: "0.5rem",
                    }}
                  >
                    📅 Data rezervării
                  </label>
                  <input
                    type="date"
                    value={filtruData}
                    onChange={(e) => setFiltruData(e.target.value)}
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

                {/* Filtru telefon utilizator */}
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
                    📱 Telefon utilizator
                  </label>
                  <input
                    type="text"
                    value={filtruTelefon}
                    onChange={(e) => setFiltruTelefon(e.target.value)}
                    placeholder="ex: 0721234567"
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

                {/* Filtru status */}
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
                    📊 Status rezervare
                  </label>
                  <select
                    value={filtruStatus}
                    onChange={(e) => setFiltruStatus(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #d1d5db",
                      borderRadius: "8px",
                      fontSize: "1rem",
                      transition: "border-color 0.2s ease",
                      height: "48px",
                      boxSizing: "border-box",
                      backgroundColor: "white",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#667eea")}
                    onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                  >
                    <option value="toate">Toate rezervările</option>
                    <option value="active">Rezervări active</option>
                    <option value="finalizate">Rezervări finalizate</option>
                  </select>
                </div>
              </div>
            )}

            {/* Afișare filtre active */}
            {hasActiveFilters && (
              <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid #e5e7eb" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
                  <span style={{ fontSize: "0.875rem", color: "#6b7280", fontWeight: "500" }}>Filtre active:</span>
                  {filtruData && (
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
                      📅 {new Date(filtruData).toLocaleDateString("ro-RO")}
                    </span>
                  )}
                  {filtruDescriere && (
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
                      🔍 "{filtruDescriere}"
                    </span>
                  )}
                  {filtruTelefon && (
                    <span
                      style={{
                        backgroundColor: "#ecfdf5",
                        color: "#166534",
                        padding: "0.25rem 0.75rem",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: "500",
                      }}
                    >
                      📱 "{filtruTelefon}"
                    </span>
                  )}
                  {filtruStatus !== "toate" && (
                    <span
                      style={{
                        backgroundColor: "#fef3c7",
                        color: "#92400e",
                        padding: "0.25rem 0.75rem",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: "500",
                      }}
                    >
                      📊{" "}
                      {filtruStatus === "active" ? "Active" : filtruStatus === "finalizate" ? "Finalizate" : "Anulate"}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <main style={{ flex: 1, padding: "0 1rem 2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {error && (
            <div
              style={{
                background: "rgba(239, 68, 68, 0.1)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                borderRadius: "16px",
                padding: "1.5rem",
                marginBottom: "2rem",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: "2rem",
                  marginBottom: "1rem",
                }}
              >
                ⚠️
              </div>
              <p
                style={{
                  color: "white",
                  fontSize: "1rem",
                  fontWeight: "500",
                }}
              >
                {error}
              </p>
            </div>
          )}

          {rezervariFiltrate.length === 0 && !error ? (
            <div
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(10px)",
                borderRadius: "20px",
                padding: "4rem 2rem",
                textAlign: "center",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
              }}
            >
              <div
                style={{
                  fontSize: "4rem",
                  marginBottom: "1.5rem",
                }}
              >
                {hasActiveFilters ? "🔍" : "📋"}
              </div>
              <h3
                style={{
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  color: "white",
                  marginBottom: "1rem",
                  margin: "0 0 1rem 0",
                }}
              >
                {hasActiveFilters ? "Nu s-au găsit rezervări" : "Nu există rezervări în sistem"}
              </h3>
              <p
                style={{
                  color: "rgba(255, 255, 255, 0.8)",
                  fontSize: "1rem",
                  marginBottom: "2rem",
                  margin: "0 0 2rem 0",
                }}
              >
                {hasActiveFilters
                  ? "Nu există rezervări care să corespundă criteriilor de filtrare selectate."
                  : "Când utilizatorii vor face rezervări, acestea vor apărea aici"}
              </p>
              <button
                onClick={() => (hasActiveFilters ? clearFilters() : (window.location.href = "/sali"))}
                style={{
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
                {hasActiveFilters ? "Șterge toate filtrele" : "Vezi Sălile"}
              </button>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gap: "1.5rem",
              }}
            >
              {rezervariFiltrate.map((r, index) => {
                const status = getReservationStatus(r)
                const user = getUserForReservation(r)
                const canEdit = status.key === "active"
                const canCancel = status.key === "active"
                const canReactivate = status.key === "anulate"
                const canDelete = status.key === "finalizate"

                return (
                  <div
                    key={r.id || index}
                    style={{
                      background: "rgba(255, 255, 255, 0.95)",
                      backdropFilter: "blur(10px)",
                      borderRadius: "20px",
                      padding: "2rem",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
                      transition: "all 0.3s ease",
                      position: "relative",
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
                    {/* Status Badge with Actions */}
                    <div
                      style={{
                        position: "absolute",
                        top: "1rem",
                        right: "1rem",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <div
                        style={{
                          background: status.bg,
                          color: "white",
                          padding: "0.5rem 1rem",
                          borderRadius: "20px",
                          fontSize: "0.875rem",
                          fontWeight: "500",
                          backdropFilter: "blur(10px)",
                        }}
                      >
                        {status.text}
                      </div>

                      {/* Actions Dropdown */}
                      <div style={{ position: "relative" }}>
                        <button
                          onClick={() => setOpenDropdown(openDropdown === r.id ? null : r.id)}
                          style={{
                            width: "32px",
                            height: "32px",
                            background: "rgba(107, 114, 128, 0.8)",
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
                            e.target.style.background = "rgba(107, 114, 128, 0.8)"
                            e.target.style.transform = "scale(1)"
                          }}
                        >
                          ⋮
                        </button>

                        {/* Dropdown Menu */}
                        {openDropdown === r.id && (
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
                              zIndex: 20,
                              minWidth: "150px",
                              maxHeight: "100px",
                              overflowY: "auto",
                            }}
                          >
                            {status.key === "finalizate" && (
                              <>
                                <button
                                  onClick={() => returnPDF(r)}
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
                                  📃 Exporta ca PDF
                                </button>
                                <button
                                  onClick={() => openDeleteModal(r)}
                                  style={{
                                    width: "100%",
                                    padding: "0.75rem 1rem",
                                    background: "transparent",
                                    border: "none",
                                    textAlign: "left",
                                    cursor: "pointer",
                                    fontSize: "0.875rem",
                                    color: "#ef4444",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                    transition: "background-color 0.2s ease",
                                  }}
                                  onMouseOver={(e) => {
                                    e.target.style.backgroundColor = "#fee2e2"
                                  }}
                                  onMouseOut={(e) => {
                                    e.target.style.backgroundColor = "transparent"
                                  }}
                                >
                                  🗑️ Șterge
                                </button>
                              </>
                            )}
                            {status.key === "active" && (
                              <>
                                <button
                                  onClick={() => openEditModal(r)}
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
                                  onClick={() => returnPDF(r)}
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
                                  📃 Exporta ca PDF
                                </button>
                                <button
                                  onClick={() => openDeleteModal(r)}
                                  style={{
                                    width: "100%",
                                    padding: "0.75rem 1rem",
                                    background: "transparent",
                                    border: "none",
                                    textAlign: "left",
                                    cursor: "pointer",
                                    fontSize: "0.875rem",
                                    color: "#ef4444",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                    transition: "background-color 0.2s ease",
                                  }}
                                  onMouseOver={(e) => {
                                    e.target.style.backgroundColor = "#fee2e2"
                                  }}
                                  onMouseOut={(e) => {
                                    e.target.style.backgroundColor = "transparent"
                                  }}
                                >
                                  🗑️ Șterge
                                </button>
                              </>
                            )}
                            {status.key === "anulate" && (
                              <button
                                onClick={() => openReactivateModal(r)}
                                style={{
                                  width: "100%",
                                  padding: "0.75rem 1rem",
                                  background: "transparent",
                                  border: "none",
                                  textAlign: "left",
                                  cursor: "pointer",
                                  fontSize: "0.875rem",
                                  color: "#10b981",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                  transition: "background-color 0.2s ease",
                                }}
                                onMouseOver={(e) => {
                                  e.target.style.backgroundColor = "#d1fae5"
                                }}
                                onMouseOut={(e) => {
                                  e.target.style.backgroundColor = "transparent"
                                }}
                              >
                                ▶️ Reactivează
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "auto 1fr",
                        gap: "1.5rem",
                        alignItems: "center",
                      }}
                    >
                      {/* Icon */}
                      <div
                        style={{
                          width: "60px",
                          height: "60px",
                          background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                          borderRadius: "16px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "24px",
                        }}
                      >
                        🏛️
                      </div>

                      {/* Details */}
                      <div>
                        <h3
                          style={{
                            fontSize: "1.25rem",
                            fontWeight: "bold",
                            color: "#1f2937",
                            marginBottom: "1rem",
                            margin: "0 0 1rem 0",
                          }}
                        >
                          {r.sala?.nume || "Sala necunoscută"}
                        </h3>

                        {/* Informații utilizator - în stil de carduri */}
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                            gap: "1rem",
                            marginBottom: "1rem",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.75rem",
                              padding: "0.75rem",
                              background: "rgba(59, 130, 246, 0.1)",
                              borderRadius: "12px",
                              border: "1px solid rgba(59, 130, 246, 0.2)",
                            }}
                          >
                            <div
                              style={{
                                width: "32px",
                                height: "32px",
                                background: "rgba(59, 130, 246, 0.2)",
                                borderRadius: "8px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "16px",
                              }}
                            >
                              👤
                            </div>
                            <div>
                              <div
                                style={{
                                  fontSize: "0.75rem",
                                  color: "#6b7280",
                                  fontWeight: "500",
                                }}
                              >
                                Utilizator
                              </div>
                              <div
                                style={{
                                  fontSize: "0.875rem",
                                  color: "#1f2937",
                                  fontWeight: "600",
                                }}
                              >
                                {user.nume || user.Nume || "Necunoscut"}
                              </div>
                            </div>
                          </div>

                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.75rem",
                              padding: "0.75rem",
                              background: "rgba(16, 185, 129, 0.1)",
                              borderRadius: "12px",
                              border: "1px solid rgba(16, 185, 129, 0.2)",
                            }}
                          >
                            <div
                              style={{
                                width: "32px",
                                height: "32px",
                                background: "rgba(16, 185, 129, 0.2)",
                                borderRadius: "8px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "16px",
                              }}
                            >
                              📱
                            </div>
                            <div>
                              <div
                                style={{
                                  fontSize: "0.75rem",
                                  color: "#6b7280",
                                  fontWeight: "500",
                                }}
                              >
                                Telefon
                              </div>
                              <div
                                style={{
                                  fontSize: "0.875rem",
                                  color: "#1f2937",
                                  fontWeight: "600",
                                }}
                              >
                                {user.telefon || user.Telefon || "N/A"}
                              </div>
                            </div>
                          </div>

                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.75rem",
                              padding: "0.75rem",
                              background: "rgba(139, 92, 246, 0.1)",
                              borderRadius: "12px",
                              border: "1px solid rgba(139, 92, 246, 0.2)",
                            }}
                          >
                            <div
                              style={{
                                width: "32px",
                                height: "32px",
                                background: "rgba(139, 92, 246, 0.2)",
                                borderRadius: "8px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "16px",
                              }}
                            >
                              🏢
                            </div>
                            <div>
                              <div
                                style={{
                                  fontSize: "0.75rem",
                                  color: "#6b7280",
                                  fontWeight: "500",
                                }}
                              >
                                Companie
                              </div>
                              <div
                                style={{
                                  fontSize: "0.875rem",
                                  color: "#1f2937",
                                  fontWeight: "600",
                                }}
                              >
                                {user.companie || user.Companie || "Fără companie"}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Informații rezervare - datele și capacitatea */}
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                            gap: "1rem",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.75rem",
                              padding: "0.75rem",
                              background: "rgba(34, 197, 94, 0.1)",
                              borderRadius: "12px",
                              border: "1px solid rgba(34, 197, 94, 0.2)",
                            }}
                          >
                            <div
                              style={{
                                width: "32px",
                                height: "32px",
                                background: "rgba(34, 197, 94, 0.2)",
                                borderRadius: "8px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "16px",
                              }}
                            >
                              🕐
                            </div>
                            <div>
                              <div
                                style={{
                                  fontSize: "0.75rem",
                                  color: "#6b7280",
                                  fontWeight: "500",
                                }}
                              >
                                De la
                              </div>
                              <div
                                style={{
                                  fontSize: "0.875rem",
                                  color: "#1f2937",
                                  fontWeight: "600",
                                }}
                              >
                                {fmt(r.dataStart ?? r.datastart ?? r.DataStart)}
                              </div>
                            </div>
                          </div>

                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.75rem",
                              padding: "0.75rem",
                              background: "rgba(239, 68, 68, 0.1)",
                              borderRadius: "12px",
                              border: "1px solid rgba(239, 68, 68, 0.2)",
                            }}
                          >
                            <div
                              style={{
                                width: "32px",
                                height: "32px",
                                background: "rgba(239, 68, 68, 0.2)",
                                borderRadius: "8px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "16px",
                              }}
                            >
                              🕐
                            </div>
                            <div>
                              <div
                                style={{
                                  fontSize: "0.75rem",
                                  color: "#6b7280",
                                  fontWeight: "500",
                                }}
                              >
                                Până la
                              </div>
                              <div
                                style={{
                                  fontSize: "0.875rem",
                                  color: "#1f2937",
                                  fontWeight: "600",
                                }}
                              >
                                {fmt(r.dataEnd ?? r.dataend ?? r.DataEnd)}
                              </div>
                            </div>
                          </div>

                          {/* Informații sală */}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.75rem",
                              padding: "0.75rem",
                              background: "rgba(251, 146, 60, 0.1)",
                              borderRadius: "12px",
                              border: "1px solid rgba(251, 146, 60, 0.2)",
                            }}
                          >
                            <div
                              style={{
                                width: "32px",
                                height: "32px",
                                background: "rgba(251, 146, 60, 0.2)",
                                borderRadius: "8px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "16px",
                              }}
                            >
                              👥
                            </div>
                            <div>
                              <div
                                style={{
                                  fontSize: "0.75rem",
                                  color: "#6b7280",
                                  fontWeight: "500",
                                }}
                              >
                                Capacitate
                              </div>
                              <div
                                style={{
                                  fontSize: "0.875rem",
                                  color: "#1f2937",
                                  fontWeight: "600",
                                }}
                              >
                                {r.sala?.capacitate || "N/A"} locuri
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>

      {/* Edit Modal */}
      {showEditModal && selectedRezervare && (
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
              }}
            >
              ✏️ Editează Rezervarea
            </h2>

            <div
              style={{
                marginBottom: "1.5rem",
                padding: "1rem",
                background: "#f8fafc",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
              }}
            >
              <div style={{ fontSize: "0.875rem", color: "#64748b", marginBottom: "0.5rem" }}>Sala selectată:</div>
              <div style={{ fontSize: "1rem", fontWeight: "600", color: "#1f2937" }}>
                🏛️ {selectedRezervare.sala?.nume || "Sala necunoscută"}
              </div>
            </div>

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
                  Data și ora de început
                </label>
                <input
                  type="datetime-local"
                  value={formData.dataStart}
                  onChange={(e) => setFormData({ ...formData, dataStart: e.target.value })}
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
                  Data și ora de sfârșit
                </label>
                <input
                  type="datetime-local"
                  value={formData.dataEnd}
                  onChange={(e) => setFormData({ ...formData, dataEnd: e.target.value })}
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
                  setSelectedRezervare(null)
                  setFormData({ dataStart: "", dataEnd: "" })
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
                onClick={handleEditRezervare}
                disabled={loadingAction || !formData.dataStart || !formData.dataEnd}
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
                  opacity: loadingAction || !formData.dataStart || !formData.dataEnd ? 0.6 : 1,
                }}
              >
                {loadingAction ? "Se salvează..." : "Salvează"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {showCancelModal && selectedRezervare && (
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
          onClick={() => setShowCancelModal(false)}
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
              ⏸️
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
              Anulează Rezervarea
            </h2>

            <p
              style={{
                color: "#6b7280",
                marginBottom: "2rem",
                margin: "0 0 2rem 0",
              }}
            >
              Ești sigur că vrei să anulezi această rezervare? Rezervarea va rămâne în istoric cu statusul "Anulată" și
              poate fi reactivată ulterior.
            </p>

            <div
              style={{
                background: "rgba(251, 146, 60, 0.1)",
                padding: "1rem",
                borderRadius: "8px",
                marginBottom: "2rem",
                border: "1px solid rgba(251, 146, 60, 0.2)",
              }}
            >
              <div style={{ fontSize: "0.875rem", color: "#1f2937", fontWeight: "500" }}>
                <div>🏛️ {selectedRezervare.sala?.nume || "Sala necunoscută"}</div>
                <div>
                  📅 {fmt(selectedRezervare.dataStart)} - {fmt(selectedRezervare.dataEnd)}
                </div>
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
                  setShowCancelModal(false)
                  setSelectedRezervare(null)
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
                onClick={handleCancelRezervare}
                disabled={loadingAction}
                style={{
                  flex: 1,
                  padding: "0.75rem",
                  background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "1rem",
                  fontWeight: "600",
                  cursor: loadingAction ? "not-allowed" : "pointer",
                  opacity: loadingAction ? 0.6 : 1,
                }}
              >
                {loadingAction ? "Se anulează..." : "Da, anulează"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reactivate Modal */}
      {showReactivateModal && selectedRezervare && (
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
          onClick={() => setShowReactivateModal(false)}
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
              ▶️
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
              Reactivează Rezervarea
            </h2>

            <p
              style={{
                color: "#6b7280",
                marginBottom: "2rem",
                margin: "0 0 2rem 0",
              }}
            >
              Ești sigur că vrei să reactivezi această rezervare? Vom verifica dacă nu există conflicte cu alte
              rezervări active.
            </p>

            <div
              style={{
                background: "rgba(16, 185, 129, 0.1)",
                padding: "1rem",
                borderRadius: "8px",
                marginBottom: "2rem",
                border: "1px solid rgba(16, 185, 129, 0.2)",
              }}
            >
              <div style={{ fontSize: "0.875rem", color: "#1f2937", fontWeight: "500" }}>
                <div>🏛️ {selectedRezervare.sala?.nume || "Sala necunoscută"}</div>
                <div>
                  📅 {fmt(selectedRezervare.dataStart)} - {fmt(selectedRezervare.dataEnd)}
                </div>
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
                  setShowReactivateModal(false)
                  setSelectedRezervare(null)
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
                Nu, anulează
              </button>
              <button
                onClick={handleReactivateRezervareWithEndpoint}
                disabled={loadingAction}
                style={{
                  flex: 1,
                  padding: "0.75rem",
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "1rem",
                  fontWeight: "600",
                  cursor: loadingAction ? "not-allowed" : "pointer",
                  opacity: loadingAction ? 0.6 : 1,
                }}
              >
                {loadingAction ? "Se verifică..." : "Da, reactivează"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && selectedRezervare && (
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
              🗑️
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
              Șterge Rezervarea Definitiv
            </h2>

            <p
              style={{
                color: "#6b7280",
                marginBottom: "2rem",
                margin: "0 0 2rem 0",
              }}
            >
              Ești sigur că vrei să ștergi definitiv această rezervare? Această acțiune este ireversibilă și rezervarea
              nu va mai putea fi recuperată.
            </p>

            <div
              style={{
                background: "rgba(254, 226, 226, 0.3)",
                padding: "1rem",
                borderRadius: "8px",
                marginBottom: "2rem",
                border: "1px solid rgba(254, 226, 226, 0.5)",
              }}
            >
              <div style={{ fontSize: "0.875rem", color: "#1f2937", fontWeight: "500" }}>
                <div>🏛️ {selectedRezervare.sala?.nume || "Sala necunoscută"}</div>
                <div>
                  📅 {fmt(selectedRezervare.dataStart)} - {fmt(selectedRezervare.dataEnd)}
                </div>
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
                  setSelectedRezervare(null)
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
                onClick={handleDeleteRezervare}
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

      <Footer />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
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
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
