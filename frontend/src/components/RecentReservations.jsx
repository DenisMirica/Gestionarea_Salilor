import { Link } from "react-router-dom"
import { Calendar, Clock, MoreHorizontal, CheckCircle, AlertCircle, XCircle } from "lucide-react"

const RecentReservations = ({ reservations, rol, userId }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case "confirmata":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "in_asteptare":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
      case "anulata":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case "confirmata":
        return "Confirmată"
      case "in_asteptare":
        return "În așteptare"
      case "anulata":
        return "Anulată"
      default:
        return "Necunoscută"
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmata":
        return "bg-green-100 text-green-800"
      case "in_asteptare":
        return "bg-yellow-100 text-yellow-800"
      case "anulata":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          {rol === "Admin" ? "Rezervări Recente (Toate)" : "Rezervările Mele"}
        </h3>
        <Link to="/rezervari" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
          Vezi toate
        </Link>
      </div>

      {reservations.length === 0 ? (
        <div className="text-center py-8">
          <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Nu există rezervări recente</p>
          <Link to="/rooms" className="inline-block mt-2 text-blue-600 hover:text-blue-800 font-medium">
            Fă prima rezervare
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((reservation) => (
            <div
              key={reservation.id}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-medium text-gray-900">{reservation.roomName}</h4>
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(reservation.status)}`}
                    >
                      {getStatusIcon(reservation.status)}
                      <span className="ml-1">{getStatusText(reservation.status)}</span>
                    </span>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(reservation.date).toLocaleDateString("ro-RO")}
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {reservation.time}
                    </div>
                  </div>
                </div>

                <button className="p-1 hover:bg-gray-100 rounded">
                  <MoreHorizontal className="h-4 w-4 text-gray-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default RecentReservations
