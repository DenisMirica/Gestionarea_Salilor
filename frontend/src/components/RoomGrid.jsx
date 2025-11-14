const RoomGrid = ({ rooms }) => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rooms &&
          rooms.map((room) => (
            <div key={room.id} className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold">{room.name}</h3>
              <p>Type: {room.type}</p>
              <p>Price: ${room.price}</p>
              <p>Capacity: {room.capacity}</p>
              {/* Add more room details here as needed */}
            </div>
          ))}
      </div>
    )
  }
  
  export default RoomGrid
  