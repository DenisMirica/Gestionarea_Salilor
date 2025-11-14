const SpecialOffers = () => {
    const offers = [
      {
        title: "Reducere Early Bird",
        description: "Rezervă cu 7 zile în avans și primești 15% reducere",
        discount: "15%",
        icon: "⏰",
        color: "from-green-500 to-emerald-600",
        validUntil: "31 Dec 2024",
      },
      {
        title: "Pachet Corporate",
        description: "Pentru rezervări de peste 4 ore, reducere de 20%",
        discount: "20%",
        icon: "🎁",
        color: "from-purple-500 to-indigo-600",
        validUntil: "Permanent",
      },
      {
        title: "Weekend Special",
        description: "Sâmbătă și duminică - prețuri reduse cu 10%",
        discount: "10%",
        icon: "💰",
        color: "from-orange-500 to-red-600",
        validUntil: "Weekends",
      },
    ]
  
    return (
      <div className="mb-16">
        <div className="text-center mb-8">
          <h3 className="font-display text-2xl font-bold text-gray-900 mb-2">Oferte speciale</h3>
          <p className="text-gray-600">Economisește la următoarea ta rezervare</p>
        </div>
  
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {offers.map((offer, index) => (
            <div
              key={index}
              className="glass-card rounded-2xl p-6 hover:shadow-xl transition-all duration-300 relative overflow-hidden"
            >
              {/* Background decoration */}
              <div
                className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${offer.color} opacity-10 rounded-full -mr-10 -mt-10`}
              ></div>
  
              <div className="relative">
                <div className={`inline-flex p-2 rounded-xl bg-gradient-to-br ${offer.color} text-white mb-4 text-sm`}>
                  {offer.icon}
                </div>
  
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-display font-semibold text-gray-900">{offer.title}</h4>
                  <span className={`px-3 py-1 rounded-full text-sm font-bold text-white bg-gradient-to-r ${offer.color}`}>
                    -{offer.discount}
                  </span>
                </div>
  
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{offer.description}</p>
  
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Valabil până: {offer.validUntil}</span>
                  <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">Aplică oferta</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }
  
  export default SpecialOffers
  