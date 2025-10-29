import React, { useEffect, useState } from "react";
import VehicleMap from "./VehicleMap";

const App = () => {
  const [vehicles, setVehicles] = useState([]);

  useEffect(() => {
    fetch("/dummy-route.json")
      .then((res) => res.json())
      .then((data) => setVehicles(data))
      .catch((err) => console.error("Error loading data:", err));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-center text-blue-700 mb-6">
        🚗 Vehicle Tracker Dashboard
      </h1>

      <VehicleMap vehicles={vehicles} />
    </div>
  );
};

export default App;
