"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import Navbar from "../components/Navbar"
import salaImage from "../assets/download.jpeg"

const Rooms = () => {
  const [sali, setSali] = useState([])
  const [minCap, setMinCap] = useState(1)
  const [maxCap, setMaxCap] = useState(100)
  const [search, setSearch] = useState("")
  const [rezervaSalaId, setRezervaSalaId] = useState(null)
  const [start, setStart] = useState("")
  const [end, setEnd] = useState("")
  const [error, setError] = useState("")
  const navigate = useNavigate()

  const fetchRooms = async () => {
    try {
      const token = localStorage.getItem("token")

      const res = await axios.get("https://localhost:44389/api/User/filter-rooms", {
        params: { minCap, maxCap, search },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (res.data.length === 0) {
        const fallback = await axios.get("https://localhost:44389/api/Sala", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        setSali(fallback.data)
      } else {
        setSali(res.data)
      }
    } catch (err) {
      console.error("Eroare la fetchRooms:", err)

      try {
        const fallback = await axios.get("https://localhost:44389/api/Sala", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })
        setSali(fallback.data)
      } catch (e) {
        console.error("Eroare și la fallback:", e)
      }
    }
  }

  useEffect(() => {
    fetchRooms()
  }, [])

  const handleRezerva = async (salaId) => {
    try {
      await axios.post(
        "https://localhost:44389/api/Rezervare",
        {
          salaId,
          dataStart: start,
          dataEnd: end,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      )
      alert("Rezervare realizată cu succes!")
      setRezervaSalaId(null)
      setStart("")
      setEnd("")
      setError("")
    } catch (err) {
      setError(err.response?.data || "Eroare la rezervare.")
    }
  }

  const handleNavigation = (path) => {
    navigate(path)
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Clean Hero Section */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-5xl sm:text-6xl font-light text-slate-900 mb-6 tracking-tight">
              Săli de <span className="font-semibold text-slate-900">Evenimente</span>
            </h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed font-light">
              Spații premium pentru evenimente corporative, conferințe și întâlniri de afaceri în medii sofisticate
            </p>
          </div>
        </div>
      </div>

      {/* Quick Navigation Section */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
            <button
              onClick={() => handleNavigation("/dashboard")}
              className="group flex items-center px-6 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 border border-blue-200 hover:border-blue-300 rounded-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center mr-3 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white font-bold text-sm">🏠</span>
              </div>
              <div>
                <div className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                  Pagina Principală
                </div>
                <div className="text-sm text-gray-600">Înapoi la dashboard</div>
              </div>
            </button>

            <button
              onClick={() => handleNavigation("/my-reservations")}
              className="group flex items-center px-6 py-3 bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 border border-purple-200 hover:border-purple-300 rounded-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center mr-3 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white font-bold text-sm">📅</span>
              </div>
              <div>
                <div className="font-semibold text-gray-900 group-hover:text-purple-700 transition-colors">
                  Rezervările Mele
                </div>
                <div className="text-sm text-gray-600">Gestionează rezervările</div>
              </div>
            </button>

            <button
              onClick={() => handleNavigation("/profile")}
              className="group flex items-center px-6 py-3 bg-gradient-to-r from-orange-50 to-red-50 hover:from-orange-100 hover:to-red-100 border border-orange-200 hover:border-orange-300 rounded-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg flex items-center justify-center mr-3 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white font-bold text-sm">👤</span>
              </div>
              <div>
                <div className="font-semibold text-gray-900 group-hover:text-orange-700 transition-colors">
                  Profilul Meu
                </div>
                <div className="text-sm text-gray-600">Setări cont</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Clean Filter Section - NO SEARCH ICONS */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 mb-12">
          <div className="flex items-center mb-8">
            <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center mr-4">
              <div className="w-3 h-3 bg-white rounded-sm"></div>
            </div>
            <div>
              <h2 className="text-2xl font-light text-slate-900">Filtrare Avansată</h2>
              <p className="text-slate-600 text-sm font-light">Personalizează căutarea pentru a găsi spațiul perfect</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">Capacitate Minimă</label>
              <input
                type="number"
                placeholder="10"
                value={minCap}
                onChange={(e) => setMinCap(e.target.value)}
                className="w-full px-4 py-4 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all duration-300 text-slate-900 placeholder-slate-400"
              />
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">Capacitate Maximă</label>
              <input
                type="number"
                placeholder="100"
                value={maxCap}
                onChange={(e) => setMaxCap(e.target.value)}
                className="w-full px-4 py-4 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all duration-300 text-slate-900 placeholder-slate-400"
              />
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">Căutare</label>
              <input
                type="text"
                placeholder="Nume sală sau descriere..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-4 py-4 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all duration-300 text-slate-900 placeholder-slate-400"
              />
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <button
              onClick={fetchRooms}
              className="px-8 py-4 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-xl transition-all duration-300 hover:shadow-lg"
            >
              Aplică Filtrele
            </button>
          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-light text-slate-900">Spații Disponibile</h2>
            <p className="text-slate-600 mt-2 font-light">{sali.length} opțiuni premium găsite</p>
          </div>
        </div>

        {/* Clean Results Grid - NO ICONS ANYWHERE */}
        {sali.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm text-center py-20 px-8">
            <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-2xl flex items-center justify-center">
              <div className="w-8 h-8 bg-gray-300 rounded-lg"></div>
            </div>
            <h3 className="text-xl font-light text-slate-900 mb-3">Nu s-au găsit spații</h3>
            <p className="text-slate-600 font-light">
              Ajustează criteriile de căutare pentru a descoperi mai multe opțiuni premium
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {sali.map((sala) => (
              <div
                key={sala.id}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
              >
                {/* Images Section - 2 photos side by side like Dashboard */}
                <div className="relative">
                  <div className="grid grid-cols-2 gap-1">
                    <div className="relative overflow-hidden">
                      <img
                        src={salaImage || "/placeholder.svg"}
                        alt={`${sala.nume} - Vedere 1`}
                        className="h-48 sm:h-52 lg:h-56 w-full object-cover hover:scale-110 transition-transform duration-700 cursor-pointer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                    <div className="relative overflow-hidden">
                      <img
                        src={salaImage || "/placeholder.svg"}
                        alt={`${sala.nume} - Vedere 2`}
                        className="h-48 sm:h-52 lg:h-56 w-full object-cover hover:scale-110 transition-transform duration-700 cursor-pointer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                  </div>

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-white/20 via-transparent to-transparent pointer-events-none"></div>
                </div>

                {/* Content Section */}
                <div className="p-8">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-2xl font-light text-slate-900 mb-2">{sala.nume}</h3>
                      <p className="text-slate-600 leading-relaxed mb-4 font-light">{sala.descriere}</p>
                      <div className="flex items-center">
                        <div className="flex items-center px-4 py-2 bg-gray-100 text-slate-700 rounded-full text-sm font-medium">
                          <div className="w-4 h-4 mr-2 bg-slate-400 rounded-full"></div>
                          {sala.capacitate} persoane
                        </div>
                      </div>
                    </div>
                    <div className="ml-4">
                      <span className="inline-flex items-center px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-medium">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div>
                        Disponibilă
                      </span>
                    </div>
                  </div>

                  {/* Reservation Section */}
                  {rezervaSalaId === sala.id ? (
                    <div className="space-y-6 border-t border-gray-200 pt-6">
                      <h4 className="font-medium text-slate-900">Configurează rezervarea</h4>
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Început</label>
                          <input
                            type="datetime-local"
                            value={start}
                            onChange={(e) => setStart(e.target.value)}
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Sfârșit</label>
                          <input
                            type="datetime-local"
                            value={end}
                            onChange={(e) => setEnd(e.target.value)}
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all duration-300"
                          />
                        </div>
                      </div>
                      <div className="flex space-x-3 pt-2">
                        <button
                          onClick={() => handleRezerva(sala.id)}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300"
                        >
                          Confirmă Rezervarea
                        </button>
                        <button
                          onClick={() => {
                            setRezervaSalaId(null)
                            setError("")
                            setStart("")
                            setEnd("")
                          }}
                          className="px-6 py-3 bg-white border border-gray-300 text-slate-700 rounded-xl hover:bg-gray-50 transition-all duration-300"
                        >
                          Anulează
                        </button>
                      </div>
                      {error && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                          <p className="text-red-700 text-sm font-light">{error}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => setRezervaSalaId(sala.id)}
                      className="w-full bg-slate-800 hover:bg-slate-900 text-white px-6 py-4 rounded-xl font-medium transition-all duration-300 mt-6"
                    >
                      Rezervă Spațiul
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Rooms
