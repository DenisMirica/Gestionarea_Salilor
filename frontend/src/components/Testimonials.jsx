const Testimonials = () => {
    const testimonials = [
      {
        name: "Maria Popescu",
        company: "TechCorp SRL",
        rating: "5.0",
        text: "Platforma perfectă pentru rezervări corporate. Interfața este intuitivă și sălile sunt excepționale.",
      },
      {
        name: "Alexandru Ionescu",
        company: "StartupHub",
        rating: "5.0",
        text: "Am organizat peste 20 de evenimente aici. Serviciul este impecabil și prețurile foarte competitive.",
      },
      {
        name: "Diana Gheorghe",
        company: "EventPro Agency",
        rating: "5.0",
        text: "Recomand cu încredere! Echipamentele sunt moderne și suportul tehnic este disponibil 24/7.",
      },
    ]
  
    return (
      <div className="py-16 bg-gradient-to-r from-gray-50 to-blue-50 rounded-3xl my-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="font-display text-3xl font-bold text-gray-900 mb-4">Ce spun clienții noștri</h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Peste 1000 de companii ne-au ales pentru evenimente importante
            </p>
          </div>
  
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="flex items-center mb-4">
                  <span className="text-sm font-semibold text-yellow-600">Rating: {testimonial.rating}</span>
                </div>
  
                <div className="relative mb-6">
                  <p className="text-gray-700 leading-relaxed">"{testimonial.text}"</p>
                </div>
  
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center mr-4">
                    <span className="text-blue-600 font-semibold text-sm">
                      {testimonial.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-sm text-gray-600">{testimonial.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
  
  export default Testimonials
  