const TrustIndicators = () => {
    const stats = [
      { number: "500+", label: "Rezervări completate", icon: "✅" },
      { number: "98%", label: "Satisfacție clienți", icon: "⭐" },
      { number: "24/7", label: "Suport disponibil", icon: "🎧" },
      { number: "15+", label: "Săli disponibile", icon: "🏢" },
    ]
  
    return (
      <div className="py-12 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3xl my-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h3 className="font-display text-2xl font-bold text-gray-900 mb-2">De încredere pentru profesioniști</h3>
            <p className="text-gray-600">Mii de companii ne-au ales pentru evenimente importante</p>
          </div>
  
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-lg mb-2 opacity-60">{stat.icon}</div>
                <div className="font-display text-3xl font-bold text-gray-900 mb-1">{stat.number}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
  
  export default TrustIndicators
  