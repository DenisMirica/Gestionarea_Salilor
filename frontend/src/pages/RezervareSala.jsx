"use client"

import { useParams, useNavigate } from "react-router-dom"
import { useState, useEffect } from "react"
import Navbar from "../components/Navbar"
import PopupNotification from "../components/popup-notification" // Asigură-te că calea e corectă

/**
 * Pagina de creare a unei rezervări pentru o sală - versiune îmbunătățită
 * Permite rezervări pe ore, zile, săptămâni cu interfață elegantă
 */
export default function RezervareSala() {
  const { id } = useParams()
  const navigate = useNavigate()

  /* ---------------- state ---------------- */

  const [sala, setSala] = useState(null)
  const [dataStart, setDataStart] = useState("")
  const [oraStart, setOraStart] = useState("")
  const [dataEnd, setDataEnd] = useState("")
  const [oraEnd, setOraEnd] = useState("")
  const [tipRezervare, setTipRezervare] = useState("ore") // "ore", "zile", "saptamani"
  const [durata, setDurata] = useState(2)
  const [loading, setLoading] = useState(false)
  const [loadingSala, setLoadingSala] = useState(true)
  // ELIMINĂ: const [msg, setMsg] = useState("") // Aceasta este starea veche
  const [rezervariExistente, setRezervariExistente] = useState([])
  const [showConflicts, setShowConflicts] = useState(false)

  // Stări pentru PopupNotification (le lași pe acestea)
  const [showPopup, setShowPopup] = useState(false)
  const [popupMessage, setPopupMessage] = useState("") // Am redenumit din `message` în `popupMessage` pentru claritate
  const [popupType, setPopupType] = useState("info") // "info", "success", "error", "warning"

  // Funcție unificată pentru a controla PopupNotification
  const triggerPopup = (message, type = "info", duration = 5000) => {
    setPopupMessage(message)
    setPopupType(type)
    setShowPopup(true)
    if (duration > 0) {
      const timer = setTimeout(() => {
        setShowPopup(false)
        // Nu mai apelăm onClose aici, pentru că PopupNotification are deja un useEffect pentru asta
      }, duration)
      return () => clearTimeout(timer)
    }
  }

  // Funcția de închidere manuală (apelată de butonul X din PopupNotification)
  const handleClosePopup = () => {
    setShowPopup(false)
    setPopupMessage("") // Resetează mesajul pentru următoarea utilizare
    setPopupType("info") // Resetează tipul
  }

  /* ------------- load sală --------------- */
  useEffect(() => {
    const fetchSala = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/Sala/${id}`, {
          credentials: "include",
        })
        if (!response.ok) {
          const errorText = await response.text() // Încercăm să citim textul erorii
          throw new Error(`Eroare ${response.status}: ${errorText || response.statusText}`)
        }
        const salaData = await response.json()
        setSala(salaData)

        // Încarcă și rezervările existente pentru verificarea conflictelor
        // AICI, API-ul /Rezervare?salaId=${id} returnează probabil rezervările user-ului logat.
        // Dacă vrei toate rezervările indiferent de user pentru verificarea conflictelor,
        // asigură-te că backend-ul tău are un endpoint permisiv pentru asta (e.g., /Rezervare/all?salaId=X)
        // și că utilizatorul curent are dreptul să-l acceseze.
        const rezervariResponse = await fetch(`${import.meta.env.VITE_API_URL}/Rezervare?salaId=${id}`, {
          credentials: "include",
        })
        if (rezervariResponse.ok) {
          const rezervari = await rezervariResponse.json()
          setRezervariExistente(rezervari)
        } else {
          const errorText = await rezervariResponse.text()
          console.warn(
            "Avertisment: Nu s-au putut încărca rezervările existente pentru verificare conflicte. ",
            errorText,
          )
          // Nu opriți încărcarea sălii dacă eșuează încărcarea rezervărilor, doar avertizați.
        }
      } catch (err) {
        console.error("Eroare la încărcarea detaliilor sălii:", err)
        // Înlocuiește setMsg/setMessage cu triggerPopup
        triggerPopup(`❌ Nu s-au putut încărca detaliile sălii: ${err.message}`, "error")
      } finally {
        setLoadingSala(false)
      }
    }
    fetchSala()
  }, [id]) // Adaugă id în dependențe

  /* ------------- helpers ---------------- */
  const isPast = (date, time = "00:00") => {
    const dateTime = new Date(`${date}T${time}`)
    return dateTime < new Date()
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("ro-RO", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const calculateEndDateTime = () => {
    if (!dataStart || !oraStart) return { dataEnd: "", oraEnd: "" }

    const start = new Date(`${dataStart}T${oraStart}`)
    const end = new Date(start)

    switch (tipRezervare) {
      case "ore":
        end.setHours(end.getHours() + durata)
        break
      case "zile":
        end.setDate(end.getDate() + durata)
        break
      case "saptamani":
        end.setDate(end.getDate() + durata * 7)
        break
    }

    return {
      dataEnd: end.toISOString().split("T")[0],
      oraEnd: end.toTimeString().slice(0, 5),
    }
  }

  // Actualizează automat data/ora de sfârșit când se schimbă parametrii
  useEffect(() => {
    if (dataStart && oraStart) {
      const { dataEnd: newDataEnd, oraEnd: newOraEnd } = calculateEndDateTime()
      setDataEnd(newDataEnd)
      setOraEnd(newOraEnd)
    }
  }, [dataStart, oraStart, tipRezervare, durata])

  // Verifică conflictele cu rezervările existente
  const checkConflicts = () => {
    if (!dataStart || !oraStart || !dataEnd || !oraEnd) return []

    const startDateTime = new Date(`${dataStart}T${oraStart}`)
    const endDateTime = new Date(`${dataEnd}T${oraEnd}`)

    return rezervariExistente.filter((rezervare) => {
      // Normalizăm câmpurile de dată pentru rezervările existente, similare cu dashboard
      const existingStart = rezervare.dataStart || rezervare.datastart || rezervare.DataStart || ""
      const existingEnd = rezervare.dataEnd || rezervare.dataend || rezervare.DataEnd || ""

      // Asigură-te că datele sunt parsate corect. Adaug "Z" dacă API-ul returnează UTC fără el.
      const rezervareStart = new Date(existingStart + "Z")
      const rezervareEnd = new Date(existingEnd + "Z")

      return startDateTime < rezervareEnd && endDateTime > rezervareStart
    })
  }

  const conflicts = checkConflicts()
  const hasConflicts = conflicts.length > 0

  /* ------------- submit ------------------ */
  const submit = async (e) => {
    e.preventDefault()

    if (isPast(dataStart, oraStart)) {
      triggerPopup("❌ Nu poți face o rezervare în trecut! Te rog să alegi o dată și oră valide.", "error")
      return
    }

    if (hasConflicts) {
      triggerPopup(
        `❌ Există conflicte cu rezervări existente! Există ${conflicts.length} rezervare(i) care se suprapun cu intervalul selectat.`,
        "error",
      )
      setShowConflicts(true) // Menține acest state dacă vrei să afișezi lista de conflicte
      return
    }

    const startIso = new Date(`${dataStart}T${oraStart}`).toISOString()
    const endIso = new Date(`${dataEnd}T${oraEnd}`).toISOString()

    setLoading(true)
    triggerPopup("⏳ Se trimite rezervarea...", "info", 0) // Durată 0 pentru a rămâne afișat

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/Rezervare`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          SalaId: id,
          DataStart: startIso,
          DataEnd: endIso,
        }),
      })

      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || res.status)
      }

      triggerPopup("✅ Rezervarea a fost creată cu succes!", "success")
      setTimeout(() => navigate("/my-reservations"), 2000)
    } catch (err) {
      console.error(err)
      triggerPopup(`❌ Eroare la procesarea rezervării: ${err.message}`, "error")
    } finally {
      setLoading(false)
      // triggerPopup se închide automat sau va fi înlocuit de un mesaj ulterior
    }
  }

  /* ------------- Loading State ------------- */
  if (loadingSala) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          position: "relative",
        }}
      >
        <Navbar />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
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
              Se încarcă detaliile sălii...
            </p>
          </div>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  /* ------------- Error State ------------- */
  if (!sala) {
    // Acest bloc va fi declanșat dacă sala nu se încarcă deloc, iar popup-ul e deja afișat de fetchSala
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          position: "relative",
        }}
      >
        <Navbar />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            minHeight: "calc(100vh - 5rem)",
            padding: "2rem",
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              padding: "2rem 3rem",
              borderRadius: "12px",
              textAlign: "center",
              backdropFilter: "blur(10px)",
              color: "white",
            }}
          >
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>❌</div>
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "bold",
                marginBottom: "0.5rem",
                margin: "0 0 0.5rem 0",
              }}
            >
              Eroare la încărcarea sălii
            </h2>
            <p style={{ fontSize: "1rem", opacity: 0.8, margin: "0 0 1rem 0" }}>
              {/* Acesta e mesajul vechi, l-am lăsat doar ca fallback vizual, dar popup-ul este sursa primară acum */}
              Nu s-au putut încărca detaliile sălii. Te rugăm să încerci din nou mai târziu.
            </p>
            <button
              onClick={() => navigate("/sali")}
              style={{
                backgroundColor: "white",
                color: "#ef4444",
                border: "none",
                padding: "0.75rem 1.5rem",
                borderRadius: "8px",
                fontSize: "1rem",
                fontWeight: "500",
                cursor: "pointer",
              }}
            >
              Înapoi la săli
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* ------------- Main UI ------------- */
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        position: "relative",
      }}
    >
      {/* Elemente decorative */}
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
          justifyContent: "flex-start",
          alignItems: "flex-start",
          padding: "2rem 2rem 2rem 2rem",
          minHeight: "calc(100vh - 5rem)",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "800px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "2rem",
            alignItems: "start",
            marginLeft: "0",
          }}
        >
          {/* Informații sală */}
          <div
            style={{
              background: "rgba(255,255,255,0.95)",
              borderRadius: "16px",
              padding: "2rem",
              boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
              backdropFilter: "blur(10px)",
            }}
          >
            <h2
              style={{
                margin: "0 0 1.5rem 0",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "1.5rem",
                fontWeight: "bold",
                color: "#1e293b",
              }}
            >
              🏛️ {sala.nume}
            </h2>

            <div style={{ marginBottom: "1.5rem" }}>
              <p
                style={{
                  color: "#64748b",
                  lineHeight: "1.6",
                  margin: "0 0 1rem 0",
                }}
              >
                {sala.descriere}
              </p>
            </div>

            {/* Detalii sală */}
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

            {/* Galerie imagini */}
            {sala.imagini && sala.imagini.length > 0 && (
              <div>
                <h3
                  style={{
                    fontSize: "1rem",
                    fontWeight: "bold",
                    color: "#1e293b",
                    marginBottom: "0.75rem",
                    margin: "0 0 0.75rem 0",
                  }}
                >
                  🖼️ Galerie foto
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(80px, 1fr))",
                    gap: "0.5rem",
                  }}
                >
                  {sala.imagini.slice(0, 4).map((caleImagine, index) => (
                    <img
                      key={index}
                      src={`${import.meta.env.VITE_API_URL.replace("/api", "")}/${caleImagine}`}
                      alt={`${sala.nume} ${index + 1}`}
                      style={{
                        width: "100%",
                        height: "80px",
                        objectFit: "cover",
                        borderRadius: "6px",
                      }}
                      onError={(e) => {
                        e.target.style.display = "none"
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Formular rezervare */}
          <div
            style={{
              background: "rgba(255,255,255,0.95)",
              borderRadius: "16px",
              padding: "2rem",
              boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
              backdropFilter: "blur(10px)",
            }}
          >
            <h3
              style={{
                margin: "0 0 1.5rem 0",
                fontSize: "1.25rem",
                fontWeight: "bold",
                color: "#1e293b",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              📅 Rezervă sala
            </h3>

            <form
              onSubmit={submit}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.5rem",
              }}
            >
              {/* Tip rezervare */}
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
                  🕐 Tipul rezervării
                </label>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: "0.5rem",
                  }}
                >
                  {[
                    { value: "ore", label: "Ore", icon: "⏰" },
                    { value: "zile", label: "Zile", icon: "📅" },
                    { value: "saptamani", label: "Săptămâni", icon: "🗓️" },
                  ].map((tip) => (
                    <button
                      key={tip.value}
                      type="button"
                      onClick={() => setTipRezervare(tip.value)}
                      style={{
                        padding: "0.75rem 0.5rem",
                        border: `2px solid ${tipRezervare === tip.value ? "#667eea" : "#e2e8f0"}`,
                        borderRadius: "8px",
                        backgroundColor: tipRezervare === tip.value ? "#f0f4ff" : "white",
                        color: tipRezervare === tip.value ? "#667eea" : "#64748b",
                        fontSize: "0.875rem",
                        fontWeight: "500",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "0.25rem",
                      }}
                    >
                      <span style={{ fontSize: "1.25rem" }}>{tip.icon}</span>
                      {tip.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Data și ora de început */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                }}
              >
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
                    📅 Data început
                  </label>
                  <input
                    type="date"
                    value={dataStart}
                    onChange={(e) => setDataStart(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #d1d5db",
                      borderRadius: "8px",
                      fontSize: "1rem",
                      transition: "border-color 0.2s ease",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#667eea")}
                    onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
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
                    ⏰ Ora început
                  </label>
                  <input
                    type="time"
                    value={oraStart}
                    onChange={(e) => setOraStart(e.target.value)}
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #d1d5db",
                      borderRadius: "8px",
                      fontSize: "1rem",
                      transition: "border-color 0.2s ease",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#667eea")}
                    onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                  />
                </div>
              </div>

              {/* Durata */}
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
                  ⏱️ Durata ({tipRezervare === "ore" ? "ore" : tipRezervare === "zile" ? "zile" : "săptămâni"})
                </label>
                <input
                  type="number"
                  min="1"
                  max={tipRezervare === "ore" ? "24" : tipRezervare === "zile" ? "30" : "12"}
                  value={durata}
                  onChange={(e) => setDurata(+e.target.value || 1)}
                  required
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    transition: "border-color 0.2s ease",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#667eea")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                />
              </div>

              {/* Sumar rezervare */}
              {dataStart && oraStart && dataEnd && oraEnd && (
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    padding: "1rem",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <h4
                    style={{
                      margin: "0 0 0.5rem 0",
                      fontSize: "0.875rem",
                      fontWeight: "600",
                      color: "#374151",
                    }}
                  >
                    📋 Sumar rezervare
                  </h4>
                  <div style={{ fontSize: "0.875rem", color: "#64748b", lineHeight: "1.5" }}>
                    <div>
                      <strong>De la:</strong> {formatDate(dataStart)} la {oraStart}
                    </div>
                    <div>
                      <strong>Până la:</strong> {formatDate(dataEnd)} la {oraEnd}
                    </div>
                    <div>
                      <strong>Durata:</strong> {durata}{" "}
                      {tipRezervare === "ore" ? "ore" : tipRezervare === "zile" ? "zile" : "săptămâni"}
                    </div>
                  </div>
                </div>
              )}

              {/* Conflicte */}
              {hasConflicts && showConflicts && (
                <div
                  style={{
                    backgroundColor: "#fef2f2",
                    border: "1px solid #fecaca",
                    padding: "1rem",
                    borderRadius: "8px",
                  }}
                >
                  <h4
                    style={{
                      margin: "0 0 0.5rem 0",
                      fontSize: "0.875rem",
                      fontWeight: "600",
                      color: "#dc2626",
                    }}
                  >
                    ⚠️ Conflicte detectate
                  </h4>
                  <div style={{ fontSize: "0.875rem", color: "#7f1d1d" }}>
                    Există {conflicts.length} rezervare(i) care se suprapun cu intervalul selectat.
                  </div>
                </div>
              )}

              {/* Buton submit */}
              <button
                type="submit"
                disabled={loading || hasConflicts}
                style={{
                  background:
                    loading || hasConflicts
                      ? "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)"
                      : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  color: "white",
                  padding: "1rem",
                  border: "none",
                  borderRadius: "10px",
                  fontSize: "1rem",
                  fontWeight: "600",
                  cursor: loading || hasConflicts ? "not-allowed" : "pointer",
                  transition: "all 0.2s ease",
                  opacity: loading || hasConflicts ? 0.6 : 1,
                }}
                onMouseOver={(e) => {
                  if (!loading && !hasConflicts) {
                    e.target.style.transform = "translateY(-2px)"
                    e.target.style.boxShadow = "0 6px 16px rgba(0,0,0,0.20)"
                  }
                }}
                onMouseOut={(e) => {
                  if (!loading && !hasConflicts) {
                    e.target.style.transform = "translateY(0)"
                    e.target.style.boxShadow = "none"
                  }
                }}
              >
                {loading ? "⏳ Se trimite..." : hasConflicts ? "❌ Există conflicte" : "🎯 Confirmă rezervarea"}
              </button>
            </form>
          </div>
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
        @media (max-width: 768px) {
          .rezervare-container {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      {showPopup && (
        <PopupNotification message={popupMessage} type={popupType} duration={5000} onClose={handleClosePopup} />
      )}
    </div>
  )
}
