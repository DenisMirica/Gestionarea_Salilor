"use client"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../../context/authcontext";
import { useState, useEffect } from "react"


const Navbar = () => {
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  // Check if screen is mobile
  useEffect(() => {
    const checkScreenSize = () => {
      if (typeof window !== "undefined") {  
        setIsMobile(window.innerWidth < 768)
        if (window.innerWidth >= 768) {
          setIsMobileMenuOpen(false)
        }
      }
    }

    checkScreenSize()
    if (typeof window !== "undefined") {
      window.addEventListener("resize", checkScreenSize)
      return () => window.removeEventListener("resize", checkScreenSize)
    }
  }, [])


  const { user, logout } = useAuth();


  const isAdmin =
        user?.Rol  === "Admin" ||
        user?.rol  === "Admin" ||
        user?.role === "Admin";

    const handleLogout = async () => {
      await logout();  
      navigate("/login");
  }

  const handleNavigation = (path) => {
    navigate(path)
    setIsMobileMenuOpen(false) // Close mobile menu after navigation
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  // Stiluri comune pentru butoane
  const buttonBaseStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.75rem 1.25rem",
    backgroundColor: "rgba(255,255,255,0.2)",
    color: "white",
    border: "1px solid rgba(255, 255, 255, 0.3)",
    borderRadius: "12px",
    fontSize: "0.875rem",
    fontWeight: "500",
    cursor: "pointer",
    transition: "all 0.3s ease",
    backdropFilter: "blur(10px)",
    textDecoration: "none",
    userSelect: "none",
    WebkitUserSelect: "none",
    MozUserSelect: "none",
    msUserSelect: "none",
    WebkitTouchCallout: "none",
    WebkitTapHighlightColor: "transparent",
    outline: "none",
    width: isMobile ? "100%" : "auto",
    justifyContent: isMobile ? "flex-start" : "center",
  }

  const buttonHoverStyle = {
    backgroundColor: "rgba(255,255,255,0.3)",
    transform: "translateY(-2px)",
    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.2)",
  }

  // Mobile button style
  const mobileButtonStyle = {
    ...buttonBaseStyle,
    width: "100%",
    justifyContent: "flex-start",
    padding: "1rem 1.5rem",
    borderRadius: "12px",
    marginBottom: "0.75rem",
    backgroundColor: "rgba(255,255,255,0.95)",
    border: "1px solid rgba(0, 0, 0, 0.1)",
    color: "#1f2937",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    transition: "all 0.3s ease",
  }

  const navigationButtons = [
    {
      id: "sali",
      path: "/sali",
      icon: "🏢",
      title: "Toate Sălile",
      subtitle: "Explorează opțiunile",
      gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    },
    {
      id: "reservations",
      path: "/my-reservations",
      icon: "📅",
      title: "Rezervările Mele",
      subtitle: "Gestionează rezervările",
      gradient: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
    },
    // Butonul "Creează Sală" doar pentru Admin
    ...(isAdmin
      ? [
          {
            id: "create",
            path: "/createSala",
            icon: "➕",
            title: "Creează Sală",
            subtitle: "Adaugă o locație nouă",
            gradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
          },
        ]
      : []),
    {
      id: "profile",
      path: "/profile",
      icon: "👤",
      title: "Profilul Meu",
      subtitle: "Setări cont",
      gradient: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
    },
  ]

  const renderNavigationButton = (button, isMobileView = false) => (
    <button
      key={button.id}
      onClick={() => handleNavigation(button.path)}
      style={isMobileView ? mobileButtonStyle : buttonBaseStyle}
      onMouseOver={(e) => {
        if (isMobileView) {
          e.currentTarget.style.backgroundColor = "rgba(59, 130, 246, 0.1)"
          e.currentTarget.style.transform = "translateX(4px)"
          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.15)"
        } else if (!isMobile) {
          Object.assign(e.currentTarget.style, buttonHoverStyle)
        }
      }}
      onMouseOut={(e) => {
        if (isMobileView) {
          e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.95)"
          e.currentTarget.style.transform = "translateX(0)"
          e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.1)"
        } else if (!isMobile) {
          e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.2)"
          e.currentTarget.style.transform = "translateY(0)"
          e.currentTarget.style.boxShadow = "none"
        }
      }}
    >
      <div
        style={{
          width: "32px",
          height: "32px",
          background: button.gradient,
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "16px",
          userSelect: "none",
          pointerEvents: "none",
        }}
      >
        {button.icon}
      </div>
      <div
        style={{
          userSelect: "none",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontSize: "0.875rem",
            fontWeight: "600",
            userSelect: "none",
            pointerEvents: "none",
            color: isMobileView ? "#1f2937" : "white",
          }}
        >
          {button.title}
        </div>
        {!isMobileView && (
          <div
            style={{
              fontSize: "0.75rem",
              opacity: "0.8",
              userSelect: "none",
              pointerEvents: "none",
            }}
          >
            {button.subtitle}
          </div>
        )}
      </div>
    </button>
  )

  return (
    <>
      <nav
        style={{
          // Improved background with better visibility
          background: "linear-gradient(135deg, rgba(102, 126, 234, 0.95) 0%, rgba(118, 75, 162, 0.95) 100%)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)", // Safari support
          borderBottom: "1px solid rgba(255, 255, 255, 0.3)",
          position: "sticky",
          top: 0,
          zIndex: 50,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
          // Fallback for browsers that don't support backdrop-filter
          minHeight: "5rem",
          display: "block !important",
          visibility: "visible !important",
        }}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "0 1rem",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              height: "5rem",
              justifyContent: "space-between",
            }}
          >
            {/* Logo/Brand */}
            <Link
              to="/dashboard"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                textDecoration: "none",
                color: "white",
                fontSize: isMobile ? "1.25rem" : "1.5rem",
                fontWeight: "bold",
                transition: "all 0.3s ease",
                userSelect: "none",
                WebkitUserSelect: "none",
                MozUserSelect: "none",
                msUserSelect: "none",
                outline: "none",
                textShadow: "0 2px 4px rgba(0,0,0,0.3)", // Better text visibility
              }}
              onMouseOver={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = "scale(1.05)"
                  e.currentTarget.style.textShadow = "0 4px 8px rgba(0,0,0,0.4)"
                }
              }}
              onMouseOut={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = "scale(1)"
                  e.currentTarget.style.textShadow = "0 2px 4px rgba(0,0,0,0.3)"
                }
              }}
            >
              <span
                style={{
                  fontSize: isMobile ? "1.5rem" : "2rem",
                  userSelect: "none",
                  pointerEvents: "none",
                }}
              >
                🏢
              </span>
              <span
                style={{
                  userSelect: "none",
                  pointerEvents: "none",
                }}
              >
                SaliApp
              </span>
            </Link>

            {/* Desktop Navigation Menu */}
            {!isMobile && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                }}
              >
                {navigationButtons.map((button) => renderNavigationButton(button))}

                {/* Admin - doar dacă e Admin */}
                {isAdmin && (
                  <Link
                    to="/admin/users"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      padding: "0.75rem 1rem",
                      color: "white",
                      textDecoration: "none",
                      fontSize: "0.875rem",
                      fontWeight: "500",
                      borderRadius: "12px",
                      transition: "all 0.3s ease",
                      background: "linear-gradient(135deg, rgba(251, 191, 36, 0.9) 0%, rgba(245, 158, 11, 0.9) 100%)",
                      border: "1px solid rgba(251, 191, 36, 0.6)",
                      boxShadow: "0 4px 12px rgba(251, 191, 36, 0.4)",
                      userSelect: "none",
                      WebkitUserSelect: "none",
                      MozUserSelect: "none",
                      msUserSelect: "none",
                      outline: "none",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background =
                        "linear-gradient(135deg, rgba(245, 158, 11, 1) 0%, rgba(217, 119, 6, 1) 100%)"
                      e.currentTarget.style.transform = "translateY(-2px)"
                      e.currentTarget.style.boxShadow = "0 8px 20px rgba(251, 191, 36, 0.5)"
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background =
                        "linear-gradient(135deg, rgba(251, 191, 36, 0.9) 0%, rgba(245, 158, 11, 0.9) 100%)"
                      e.currentTarget.style.transform = "translateY(0)"
                      e.currentTarget.style.boxShadow = "0 4px 12px rgba(251, 191, 36, 0.4)"
                    }}
                  >
                    <span
                      style={{
                        fontSize: "1.1rem",
                        userSelect: "none",
                        pointerEvents: "none",
                      }}
                    >
                      👑
                    </span>
                    <span
                      style={{
                        userSelect: "none",
                        pointerEvents: "none",
                      }}
                    >
                      Admin
                    </span>
                  </Link>
                )}
              </div>
            )}

            {/* Mobile & Desktop Right Section */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
              }}
            >
              {/* Desktop Logout Button */}
              {!isMobile && (
                <button
                  onClick={handleLogout}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    padding: "0.75rem 1.25rem",
                    background: "rgba(255, 255, 255, 0.2)",
                    color: "white",
                    border: "1px solid rgba(255, 255, 255, 0.4)",
                    borderRadius: "12px",
                    fontSize: "0.875rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    backdropFilter: "blur(10px)",
                    userSelect: "none",
                    WebkitUserSelect: "none",
                    MozUserSelect: "none",
                    msUserSelect: "none",
                    outline: "none",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background =
                      "linear-gradient(135deg, rgba(239, 68, 68, 0.9) 0%, rgba(220, 38, 38, 0.9) 100%)"
                    e.currentTarget.style.transform = "translateY(-2px)"
                    e.currentTarget.style.boxShadow = "0 8px 20px rgba(239, 68, 68, 0.4)"
                    e.currentTarget.style.border = "1px solid rgba(239, 68, 68, 0.6)"
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)"
                    e.currentTarget.style.transform = "translateY(0)"
                    e.currentTarget.style.boxShadow = "none"
                    e.currentTarget.style.border = "1px solid rgba(255, 255, 255, 0.4)"
                  }}
                >
                  <span
                    style={{
                      fontSize: "1rem",
                      userSelect: "none",
                      pointerEvents: "none",
                    }}
                  >
                    👋
                  </span>
                  <span
                    style={{
                      userSelect: "none",
                      pointerEvents: "none",
                    }}
                  >
                    Logout
                  </span>
                </button>
              )}

              {/* Mobile Hamburger Menu Button */}
              {isMobile && (
                <button
                  onClick={toggleMobileMenu}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "48px",
                    height: "48px",
                    background: "rgba(255, 255, 255, 0.25)",
                    border: "1px solid rgba(255, 255, 255, 0.4)",
                    borderRadius: "12px",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    backdropFilter: "blur(10px)",
                    userSelect: "none",
                    outline: "none",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.35)"
                    e.currentTarget.style.transform = "scale(1.05)"
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.25)"
                    e.currentTarget.style.transform = "scale(1)"
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                      userSelect: "none",
                      pointerEvents: "none",
                    }}
                  >
                    <div
                      style={{
                        width: "20px",
                        height: "2px",
                        backgroundColor: "white",
                        borderRadius: "1px",
                        transition: "all 0.3s ease",
                        transform: isMobileMenuOpen ? "rotate(45deg) translate(6px, 6px)" : "none",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                      }}
                    ></div>
                    <div
                      style={{
                        width: "20px",
                        height: "2px",
                        backgroundColor: "white",
                        borderRadius: "1px",
                        transition: "all 0.3s ease",
                        opacity: isMobileMenuOpen ? 0 : 1,
                        boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                      }}
                    ></div>
                    <div
                      style={{
                        width: "20px",
                        height: "2px",
                        backgroundColor: "white",
                        borderRadius: "1px",
                        transition: "all 0.3s ease",
                        transform: isMobileMenuOpen ? "rotate(-45deg) translate(6px, -6px)" : "none",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                      }}
                    ></div>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobile && isMobileMenuOpen && (
        <div
          style={{
            position: "fixed",
            top: "5rem",
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.6)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            zIndex: 40,
            animation: "fadeIn 0.3s ease",
          }}
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            style={{
              background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 252, 0.98) 100%)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              margin: "1rem",
              borderRadius: "20px",
              padding: "2rem",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
              border: "1px solid rgba(255, 255, 255, 0.4)",
              animation: "slideDown 0.3s ease",
              maxHeight: "calc(100vh - 8rem)",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Navigation Buttons */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                marginBottom: "1rem",
              }}
            >
              {navigationButtons.map((button) => renderNavigationButton(button, true))}

              {/* Mobile Admin Button */}
              {isAdmin && (
                <button
                  onClick={() => handleNavigation("/admin/users")}
                  style={{
                    ...mobileButtonStyle,
                    background: "linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.15) 100%)",
                    border: "1px solid rgba(251, 191, 36, 0.3)",
                    color: "#92400e",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.backgroundColor = "rgba(251, 191, 36, 0.2)"
                    e.currentTarget.style.transform = "translateX(4px)"
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background =
                      "linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.15) 100%)"
                    e.currentTarget.style.transform = "translateX(0)"
                  }}
                >
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "16px",
                    }}
                  >
                    👑
                  </div>
                  <div>
                    <div style={{ fontSize: "0.875rem", fontWeight: "600" }}>Admin Panel</div>
                  </div>
                </button>
              )}
            </div>

            {/* Mobile Logout Button */}
            <button
              onClick={handleLogout}
              style={{
                ...mobileButtonStyle,
                background: "linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.15) 100%)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                color: "#dc2626",
                marginBottom: 0,
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(239, 68, 68, 0.2)"
                e.currentTarget.style.transform = "translateX(4px)"
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background =
                  "linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.15) 100%)"
                e.currentTarget.style.transform = "translateX(0)"
              }}
            >
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "16px",
                }}
              >
                👋
              </div>
              <div>
                <div style={{ fontSize: "0.875rem", fontWeight: "600" }}>Logout</div>
              </div>
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideDown {
          from { 
            opacity: 0;
            transform: translateY(-20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Fallback for browsers without backdrop-filter support */
        @supports not (backdrop-filter: blur(20px)) {
          nav {
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.98) 0%, rgba(118, 75, 162, 0.98) 100%) !important;
          }
        }
      `}</style>
    </>
  )
}

export default Navbar
