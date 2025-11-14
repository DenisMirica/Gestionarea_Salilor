import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authcontext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PopupNotification from "../components/popup-notification";

const CreareSali = () => {
  const [nume, setNume] = useState('Palatul parlamentului');
  const [descriere, setDescriere] = useState('Descriere de test.');
  const [capacitate, setCapacitate] = useState(10);
  const [adresa, setAdresa] = useState('Strada Izvor, nr 2-4, Bucuresti');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupType, setPopupType] = useState("info");

  const triggerPopup = (message, type = "info", duration = 5000) => {
    setPopupMessage(message);
    setPopupType(type);
    setShowPopup(true);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setPopupMessage("");
    setPopupType("info"); 
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      const imageFiles = files.filter(file => file.type.startsWith('image/'));
      setSelectedFiles(prev => [...prev, ...imageFiles]);
    }
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    triggerPopup("⏳ Se trimite cererea...", "info", 0);

    const formData = new FormData();
    formData.append('Nume', nume);
    formData.append('Descriere', descriere);
    formData.append('Capacitate', capacitate);
    formData.append('Adresa', adresa);

    if (selectedFiles.length > 0) {
      selectedFiles.forEach(file => {
        formData.append('Imagini', file);
      });
    }

    axios.defaults.withCredentials = true;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/Sala`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData ? JSON.stringify(errorData) : `Eroare ${response.status}`;
        throw new Error(errorMessage);
      }

      const result = await response.json();
      triggerPopup("✅ Sala a fost creată cu succes!", "success");
      setTimeout(() => navigate("/sali"), 2000);
    } catch (error) {
      console.error(error);
      triggerPopup(`❌ Eroare la creare: ${error.message}`, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      position: 'relative'
    }}>
      {/* Elemente decorative de fundal */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '5%',
        width: '200px',
        height: '200px',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '50%',
        filter: 'blur(40px)',
        animation: 'float 6s ease-in-out infinite'
      }}></div>
      <div style={{
        position: 'absolute',
        top: '60%',
        right: '10%',
        width: '150px',
        height: '150px',
        background: 'rgba(255,255,255,0.08)',
        borderRadius: '50%',
        filter: 'blur(30px)',
        animation: 'float 8s ease-in-out infinite reverse'
      }}></div>

      <Navbar />

      <div style={{ padding: '2rem 1rem' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              marginBottom: '1rem'
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px'
              }}>
                🏢
              </div>
            </div>
            <h1 style={{
              fontSize: '2.5rem',
              fontWeight: 'bold',
              color: 'white',
              marginBottom: '0.5rem',
              margin: '0 0 0.5rem 0',
              textShadow: '0 4px 8px rgba(0,0,0,0.3)'
            }}>
              Creează o sală nouă
            </h1>
            <p style={{
              color: 'rgba(255,255,255,0.8)',
              fontSize: '1.1rem',
              margin: 0,
              textShadow: '0 2px 4px rgba(0,0,0,0.2)'
            }}>
              Completează informațiile pentru a adăuga o nouă sală în sistem
            </p>
          </div>

          {/* Form Container */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(15px)',
            borderRadius: '20px',
            padding: '2.5rem',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Nume sală */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#374151',
                  fontWeight: '600',
                  marginBottom: '0.5rem',
                  fontSize: '0.875rem'
                }}>
                  🏢 Nume sală
                </label>
                <input
                  type="text"
                  value={nume}
                  onChange={(e) => setNume(e.target.value)}
                  placeholder="ex: Palatul Parlamentului"
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem',
                    borderRadius: '12px',
                    border: '2px solid rgba(209, 213, 219, 0.3)',
                    fontSize: '1rem',
                    background: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.3s ease',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(209, 213, 219, 0.3)';
                    e.target.style.boxShadow = 'none';
                  }}
                  required
                />
              </div>

              {/* Descriere */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#374151',
                  fontWeight: '600',
                  marginBottom: '0.5rem',
                  fontSize: '0.875rem'
                }}>
                  📝 Descriere
                </label>
                <textarea
                  value={descriere}
                  onChange={(e) => setDescriere(e.target.value)}
                  placeholder="Descrieți sala, facilitățile disponibile și alte detalii relevante..."
                  rows="4"
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem',
                    borderRadius: '12px',
                    border: '2px solid rgba(209, 213, 219, 0.3)',
                    fontSize: '1rem',
                    background: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.3s ease',
                    outline: 'none',
                    resize: 'none',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(209, 213, 219, 0.3)';
                    e.target.style.boxShadow = 'none';
                  }}
                  required
                />
              </div>

              {/* Grid pentru Capacitate și Adresă */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1rem'
              }}>
                {/* Capacitate */}
                <div>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#374151',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem'
                  }}>
                    👥 Capacitate
                  </label>
                  <input
                    type="number"
                    value={capacitate}
                    onChange={(e) => setCapacitate(parseInt(e.target.value, 10))}
                    placeholder="ex: 100"
                    min="1"
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      borderRadius: '12px',
                      border: '2px solid rgba(209, 213, 219, 0.3)',
                      fontSize: '1rem',
                      background: 'rgba(255, 255, 255, 0.8)',
                      backdropFilter: 'blur(10px)',
                      transition: 'all 0.3s ease',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'rgba(209, 213, 219, 0.3)';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>

                {/* Adresă */}
                <div>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#374151',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem'
                  }}>
                    📍 Adresă
                  </label>
                  <input
                    type="text"
                    value={adresa}
                    onChange={(e) => setAdresa(e.target.value)}
                    placeholder="ex: Strada Izvor, nr 2-4, București"
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      borderRadius: '12px',
                      border: '2px solid rgba(209, 213, 219, 0.3)',
                      fontSize: '1rem',
                      background: 'rgba(255, 255, 255, 0.8)',
                      backdropFilter: 'blur(10px)',
                      transition: 'all 0.3s ease',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'rgba(209, 213, 219, 0.3)';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>
              </div>

              {/* Imagini sală */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#374151',
                  fontWeight: '600',
                  marginBottom: '0.5rem',
                  fontSize: '0.875rem'
                }}>
                  🖼️ Imagini sală
                </label>
                
                <div
                  style={{
                    border: dragActive ? '2px dashed #667eea' : '2px dashed rgba(209, 213, 219, 0.5)',
                    borderRadius: '12px',
                    padding: '3rem 2rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: dragActive ? 'rgba(102, 126, 234, 0.05)' : 'rgba(248, 250, 252, 0.5)',
                    transition: 'all 0.3s ease',
                    position: 'relative'
                  }}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.6 }}>📤</div>
                  <div>
                    <p style={{
                      fontSize: '1.125rem',
                      fontWeight: '600',
                      color: '#374151',
                      margin: '0 0 0.5rem 0'
                    }}>
                      Încarcă imagini sau trage și lasă aici
                    </p>
                    <p style={{
                      color: '#6b7280',
                      margin: 0,
                      fontSize: '0.875rem'
                    }}>
                      PNG, JPG, GIF până la 10MB fiecare
                    </p>
                  </div>
                  
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      cursor: 'pointer'
                    }}
                  />
                </div>

                {/* Preview fișiere */}
                {selectedFiles.length > 0 && (
                  <div style={{ marginTop: '1rem' }}>
                    <p style={{ 
                      color: '#374151', 
                      fontWeight: '600', 
                      marginBottom: '0.5rem',
                      fontSize: '0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      📁 Fișiere selectate ({selectedFiles.length})
                    </p>
                    <div style={{ 
                      maxHeight: '8rem', 
                      overflowY: 'auto',
                      border: '1px solid rgba(209, 213, 219, 0.3)',
                      borderRadius: '8px',
                      padding: '0.5rem'
                    }}>
                      {selectedFiles.map((file, index) => (
                        <div key={index} style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          backgroundColor: 'rgba(248, 250, 252, 0.8)',
                          padding: '0.5rem 1rem',
                          borderRadius: '6px',
                          marginBottom: '0.5rem',
                          border: '1px solid rgba(209, 213, 219, 0.2)'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#374151' }}>
                            <span>🖼️</span>
                            <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>{file.name}</span>
                            <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                              ({(file.size / 1024 / 1024).toFixed(2)} MB)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== index))}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#ef4444',
                              cursor: 'pointer',
                              fontSize: '0.875rem',
                              padding: '0.25rem',
                              borderRadius: '4px',
                              transition: 'background-color 0.2s ease'
                            }}
                            onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                            onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                          >
                            ❌
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Butoane */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '1rem', 
                paddingTop: '1rem' 
              }}>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  disabled={isLoading}
                  style={{
                    padding: '0.875rem 1.5rem',
                    backgroundColor: 'white',
                    color: '#6b7280',
                    fontWeight: '600',
                    borderRadius: '12px',
                    border: '2px solid rgba(209, 213, 219, 0.3)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    fontSize: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.backgroundColor = '#f9fafb';
                    e.target.style.borderColor = '#9ca3af';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.backgroundColor = 'white';
                    e.target.style.borderColor = 'rgba(209, 213, 219, 0.3)';
                  }}
                >
                  ← Anulează
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    padding: '0.875rem 1.5rem',
                    background: isLoading 
                      ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.6) 0%, rgba(118, 75, 162, 0.6) 100%)'
                      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    fontWeight: '600',
                    borderRadius: '12px',
                    border: 'none',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: isLoading 
                      ? 'none' 
                      : '0 4px 15px rgba(102, 126, 234, 0.4)',
                    opacity: isLoading ? 0.7 : 1,
                    fontSize: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                  onMouseOver={(e) => {
                    if (!isLoading) {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.5)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isLoading) {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                    }
                  }}
                >
                  {isLoading ? (
                    <>
                      <div style={{
                        width: '1rem',
                        height: '1rem',
                        border: '2px solid rgba(255, 255, 255, 0.3)',
                        borderTop: '2px solid white',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }}></div>
                      Se trimite...
                    </>
                  ) : (
                    <>✨ Creează sala</>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Mesaj status */}
          {statusMessage && (
            <div style={{
              marginTop: '1.5rem',
              padding: '1.5rem',
              borderRadius: '12px',
              backdropFilter: 'blur(15px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              backgroundColor: statusMessage.includes('succes') 
                ? 'rgba(34, 197, 94, 0.15)' 
                : statusMessage.includes('Eroare') 
                ? 'rgba(239, 68, 68, 0.15)'
                : 'rgba(59, 130, 246, 0.15)',
              color: 'white'
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.5rem' }}>
                  {statusMessage.includes('succes') ? '✅' : 
                   statusMessage.includes('Eroare') ? '❌' : '⏳'}
                </span>
                <div>
                  <h3 style={{ 
                    fontWeight: '600', 
                    marginBottom: '0.5rem', 
                    margin: '0 0 0.5rem 0',
                    fontSize: '1.125rem'
                  }}>
                    Status:
                  </h3>
                  <div style={{
                    fontSize: '0.875rem',
                    lineHeight: '1.5',
                    opacity: 0.9
                  }}>
                    {statusMessage}
                  </div>
                </div>
              </div>
            </div>
          )}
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

      {showPopup && (
        <PopupNotification
          message={popupMessage}
          type={popupType}
          duration={5000} 
          onClose={handleClosePopup}
        />
      )}
    </div>
  );
};

export default CreareSali;