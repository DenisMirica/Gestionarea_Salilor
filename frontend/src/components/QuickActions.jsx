import { Link } from "react-router-dom"
import { Plus, Calendar, FileText, Settings, Users, BarChart3 } from "lucide-react"

const QuickActions = ({ rol }) => {
  const userActions = [
    {
      title: "Rezervare Nouă",
      description: "Rezervă o sală pentru evenimentul tău",
      icon: Plus,
      link: "/rooms",
      color: "bg-blue-600 hover:bg-blue-700",
    },
    {
      title: "Rezervările Mele",
      description: "Vezi și gestionează rezervările tale",
      icon: Calendar,
      link: "/rezervari",
      color: "bg-green-600 hover:bg-green-700",
    },
    {
      title: "Export PDF",
      description: "Descarcă detaliile rezervărilor",
      icon: FileText,
      link: "/export",
      color: "bg-purple-600 hover:bg-purple-700",
    },
  ]

  const adminActions = [
    ...userActions,
    {
      title: "Gestionare Săli",
      description: "Adaugă, editează sau șterge săli",
      icon: Settings,
      link: "/admin/rooms",
      color: "bg-red-600 hover:bg-red-700",
    },
    {
      title: "Utilizatori",
      description: "Gestionează conturile utilizatorilor",
      icon: Users,
      link: "/admin/users",
      color: "bg-indigo-600 hover:bg-indigo-700",
    },
    {
      title: "Rapoarte",
      description: "Vezi statistici și rapoarte detaliate",
      icon: BarChart3,
      link: "/admin/reports",
      color: "bg-yellow-600 hover:bg-yellow-700",
    },
  ]

  const actions = rol === "Admin" ? adminActions : userActions

  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Acțiuni Rapide</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {actions.map((action, index) => (
          <Link
            key={index}
            to={action.link}
            className="group bg-white rounded-lg shadow-sm p-6 border border-gray-200 hover:shadow-md transition-all duration-200 hover:border-gray-300"
          >
            <div className="flex items-start space-x-4">
              <div className={`p-2 rounded-lg ${action.color} text-white group-hover:scale-110 transition-transform`}>
                <action.icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {action.title}
                </h3>
                <p className="text-xs text-gray-500 mt-1">{action.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default QuickActions
