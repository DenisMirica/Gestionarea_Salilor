const PopularFilters = () => {
    const filters = [
      { name: "Disponibil acum", count: "2 săli", active: true },
      { name: "Proiector inclus", count: "8 săli", active: false },
      { name: "WiFi gratuit", count: "12 săli", active: false },
      { name: "Aer condiționat", count: "10 săli", active: false },
      { name: "Parcare gratuită", count: "6 săli", active: false },
      { name: "Catering disponibil", count: "4 săli", active: false },
    ]
  
    return (
      <div className="mb-8">
        <h3 className="font-display text-xl font-semibold text-gray-900 mb-4">Filtre populare</h3>
        <div className="flex flex-wrap gap-3">
          {filters.map((filter, index) => (
            <button
              key={index}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                filter.active
                  ? "bg-blue-600 text-white shadow-lg"
                  : "bg-white text-gray-700 border border-gray-200 hover:border-blue-300 hover:bg-blue-50"
              }`}
            >
              {filter.name} <span className="text-xs opacity-75">({filter.count})</span>
            </button>
          ))}
        </div>
      </div>
    )
  }
  
  export default PopularFilters
  