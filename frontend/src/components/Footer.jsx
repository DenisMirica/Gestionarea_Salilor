"use client"

const Footer = () => {
  return (
    <footer
      style={{
        position: "relative",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "white",
        overflow: "hidden",
      }}
    >
      {/* Elemente decorative de fundal */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "10%",
          width: "120px",
          height: "120px",
          background: "rgba(255, 255, 255, 0.1)",
          borderRadius: "50%",
          filter: "blur(40px)",
          animation: "float 8s ease-in-out infinite",
        }}
      ></div>
      <div
        style={{
          position: "absolute",
          bottom: "10%",
          right: "10%",
          width: "100px",
          height: "100px",
          background: "rgba(255, 255, 255, 0.08)",
          borderRadius: "50%",
          filter: "blur(30px)",
          animation: "float 6s ease-in-out infinite reverse",
        }}
      ></div>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "160px",
          height: "160px",
          background: "rgba(255, 255, 255, 0.05)",
          borderRadius: "50%",
          filter: "blur(60px)",
        }}
      ></div>

      <div
        style={{
          position: "relative",
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "3rem 1rem 2rem",
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "2rem" }}>
          {/* Support Section */}
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "80px",
                height: "80px",
                background: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
                borderRadius: "20px",
                marginBottom: "1.5rem",
                boxShadow: "0 8px 32px rgba(59, 130, 246, 0.3)",
                fontSize: "32px",
              }}
            >
              🛠️
            </div>

            <h4
              style={{
                fontSize: "2rem",
                fontWeight: "bold",
                marginBottom: "0.5rem",
                color: "white",
              }}
            >
              Suport Tehnic
            </h4>

            <p
              style={{
                color: "rgba(156, 163, 175, 1)",
                marginBottom: "2rem",
                maxWidth: "400px",
                margin: "0 auto 2rem auto",
                fontSize: "1rem",
              }}
            >
              Echipa noastră este aici să te ajute cu orice întrebări sau probleme
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: "1.5rem",
                maxWidth: "900px",
                margin: "0 auto",
              }}
            >
              {/* Email */}
              <a
                href="mailto:support@saliapp.ro"
                style={{
                  display: "block",
                  padding: "2rem",
                  background: "rgba(255, 255, 255, 0.15)",
                  backdropFilter: "blur(10px)",
                  borderRadius: "20px",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  textDecoration: "none",
                  color: "inherit",
                  transition: "all 0.3s ease",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)"
                  e.currentTarget.style.border = "1px solid rgba(59, 130, 246, 0.5)"
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(59, 130, 246, 0.2)"
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateY(0)"
                  e.currentTarget.style.border = "1px solid rgba(255, 255, 255, 0.2)"
                  e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.1)"
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                  <div
                    style={{
                      width: "60px",
                      height: "60px",
                      background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                      borderRadius: "16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "1rem",
                      fontSize: "24px",
                      boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
                    }}
                  >
                    📧
                  </div>
                  <h5
                    style={{
                      fontWeight: "600",
                      color: "white",
                      marginBottom: "0.5rem",
                      fontSize: "1.125rem",
                      margin: "0 0 0.5rem 0",
                    }}
                  >
                    Email
                  </h5>
                  <p style={{ color: "#60a5fa", fontWeight: "500", margin: "0 0 0.25rem 0", fontSize: "1rem" }}>
                    support@saliapp.ro
                  </p>
                  <p style={{ color: "rgba(156, 163, 175, 1)", fontSize: "0.875rem", margin: 0 }}>Răspuns în 24h</p>
                </div>
              </a>

              {/* Phone */}
              <a
                href="tel:+40728159598"
                style={{
                  display: "block",
                  padding: "2rem",
                  background: "rgba(255, 255, 255, 0.15)",
                  backdropFilter: "blur(10px)",
                  borderRadius: "20px",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  textDecoration: "none",
                  color: "inherit",
                  transition: "all 0.3s ease",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)"
                  e.currentTarget.style.border = "1px solid rgba(34, 197, 94, 0.5)"
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(34, 197, 94, 0.2)"
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateY(0)"
                  ;(e.currentTarget.style.border = "1px solid rgba(255, 255, 255, 0.2)"),
                    (e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.1)")
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                  <div
                    style={{
                      width: "60px",
                      height: "60px",
                      background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                      borderRadius: "16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "1rem",
                      fontSize: "24px",
                      boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
                    }}
                  >
                    📞
                  </div>
                  <h5
                    style={{
                      fontWeight: "600",
                      color: "white",
                      marginBottom: "0.5rem",
                      fontSize: "1.125rem",
                      margin: "0 0 0.5rem 0",
                    }}
                  >
                    Telefon
                  </h5>
                  <p style={{ color: "#34d399", fontWeight: "500", margin: "0 0 0.25rem 0", fontSize: "1rem" }}>
                    +40 728 159 598
                  </p>
                  <p style={{ color: "rgba(156, 163, 175, 1)", fontSize: "0.875rem", margin: 0 }}>Suport direct</p>
                </div>
              </a>

              {/* Schedule */}
              <div
                style={{
                  display: "block",
                  padding: "2rem",
                  background: "rgba(255, 255, 255, 0.15)",
                  backdropFilter: "blur(10px)",
                  borderRadius: "20px",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  transition: "all 0.3s ease",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)"
                  e.currentTarget.style.border = "1px solid rgba(147, 51, 234, 0.5)"
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(147, 51, 234, 0.2)"
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateY(0)"
                  ;(e.currentTarget.style.border = "1px solid rgba(255, 255, 255, 0.2)"),
                    (e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.1)")
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                  <div
                    style={{
                      width: "60px",
                      height: "60px",
                      background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                      borderRadius: "16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "1rem",
                      fontSize: "24px",
                      boxShadow: "0 4px 12px rgba(139, 92, 246, 0.3)",
                    }}
                  >
                    🕒
                  </div>
                  <h5
                    style={{
                      fontWeight: "600",
                      color: "white",
                      marginBottom: "0.5rem",
                      fontSize: "1.125rem",
                      margin: "0 0 0.5rem 0",
                    }}
                  >
                    Program
                  </h5>
                  <p style={{ color: "#a78bfa", fontWeight: "500", margin: "0 0 0.25rem 0", fontSize: "1rem" }}>
                    Luni – Vineri
                  </p>
                  <p style={{ color: "rgba(156, 163, 175, 1)", fontSize: "0.875rem", margin: 0 }}>09:00 – 18:00</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div
          style={{
            marginTop: "3rem",
            paddingTop: "2rem",
            borderTop: "1px solid rgba(75, 85, 99, 0.5)",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: window.innerWidth < 768 ? "column" : "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                color: "rgba(156, 163, 175, 1)",
                fontSize: "0.875rem",
              }}
            >
              <span style={{ color: "#ef4444" }}>❤️</span>
              <span>Dezvoltat cu pasiune pentru eficiență</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                color: "rgba(156, 163, 175, 1)",
                fontSize: "0.875rem",
              }}
            >
              <span>🚀</span>
              <span>SaliApp - Rezervări inteligente</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
      `}</style>
    </footer>
  )
}

export default Footer
