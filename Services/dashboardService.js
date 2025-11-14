import api from "./api"

export const dashboardService = {
  // Obține statistici pentru dashboard
  async getDashboardStats() {
    try {
      const [saliResponse, rezervariResponse, availableRoomsResponse] = await Promise.all([
        api.get("/Sala"),
        api.get("/User/me/reservations"),
        api.get("/User/available-rooms", {
          params: {
            start: new Date().toISOString(),
            end: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // următoarele 24h
          },
        }),
      ])

      const sali = saliResponse.data
      const rezervari = rezervariResponse.data
      const availableRooms = availableRoomsResponse.data

      // Calculează rezervările de astăzi
      const today = new Date().toDateString()
      const todayReservations = rezervari.filter((r) => new Date(r.dataStart).toDateString() === today)

      return {
        totalRooms: sali.length,
        activeReservations: rezervari.length,
        todayReservations: todayReservations.length,
        availableRooms: availableRooms.length,
      }
    } catch (error) {
      console.error("Eroare la încărcarea statisticilor:", error)
      throw error
    }
  },

  // Obține rezervările recente
  async getRecentReservations() {
    try {
      const response = await api.get("/User/me/reservations")
      return response.data.slice(0, 5) // Ultimele 5 rezervări
    } catch (error) {
      console.error("Eroare la încărcarea rezervărilor:", error)
      throw error
    }
  },

  // Obține toate sălile
  async getRooms() {
    try {
      const response = await api.get("/Sala")
      return response.data
    } catch (error) {
      console.error("Eroare la încărcarea sălilor:", error)
      throw error
    }
  },

  // Verifică disponibilitatea unei săli
  async checkRoomAvailability(roomId, start, end) {
    try {
      const response = await api.get("/User/available-rooms", {
        params: { start, end },
      })
      return response.data.some((room) => room.id === roomId)
    } catch (error) {
      console.error("Eroare la verificarea disponibilității:", error)
      return false
    }
  },
}
