import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Polyline, } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import AnimatedMarker from "./AnimatedMarker";


const INITIAL_CENTER = [17.385044, 78.486671];

const vehicleIcon = L.divIcon({
    className: "text-2xl",
    html: '<span class="text-green-600">🚗</span>',
    iconSize: [24, 24],
});

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;
    return Math.sqrt(dLat * dLat + dLon * dLon) * 111.32;
}

function calculateSpeedKmH(currentIndex, routeData) {
    if (currentIndex === 0 || routeData.length <= 1) return "0.00";
    const currPoint = routeData[currentIndex];
    const prevPoint = routeData[currentIndex - 1];
    const distanceKm = calculateDistanceKm(
        prevPoint.lat,
        prevPoint.lng,
        currPoint.lat,
        currPoint.lng
    );
    const timeDeltaMs =
        new Date(currPoint.timestamp) - new Date(prevPoint.timestamp);
    const timeDeltaHours = timeDeltaMs / (1000 * 60 * 60);
    if (timeDeltaHours <= 0) return "N/A";
    const speed = distanceKm / timeDeltaHours;
    return speed.toFixed(2);
}

export default function VehicleMap() {
    const [routeData, setRouteData] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const intervalRef = useRef(null);

    useEffect(() => {
        const loadData = async () => {
            const response = await fetch("/dummy-route.json");
            const data = await response.json();
            setRouteData(
                data.map((p) => ({
                    lat: p.latitude,
                    lng: p.longitude,
                    timestamp: p.timestamp,
                }))
            );
        };
        loadData();
    }, []);

    useEffect(() => {
        if (isPlaying && routeData.length > 0 && currentIndex < routeData.length - 1) {
            intervalRef.current = setInterval(() => {
                setCurrentIndex((prev) => prev + 1);
            }, 2000);
        }
        return () => clearInterval(intervalRef.current);
    }, [isPlaying, currentIndex, routeData]);

    const togglePlay = () => setIsPlaying((p) => !p);
    const resetSimulation = () => {
        setIsPlaying(false);
        setCurrentIndex(0);
    };

    const currentPosition = routeData[currentIndex] && routeData[currentIndex].lat && routeData[currentIndex].lng
        ? routeData[currentIndex]
        : {
            lat: INITIAL_CENTER[0],
            lng: INITIAL_CENTER[1],
            timestamp: new Date().toISOString(),
        };

    const fullRouteCoords = routeData.map((p) => [p.lat, p.lng]);

    return (
        <div className="h-screen w-full relative">
            <MapContainer center={INITIAL_CENTER} zoom={15} scrollWheelZoom className="h-full w-full z-0">
                <TileLayer
                    attribution='&copy; <a href="[http://osm.org/copyright](http://osm.org/copyright)">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {routeData.length > 0 && (
                    <Polyline
                        pathOptions={{ color: 'green', weight: 4, opacity: 0.5 }}
                        positions={routeData.slice(0, currentIndex + 1).map(p => [p.lat, p.lng])}
                    />
                )}

                {/* Animated Marker */}
                {currentPosition?.lat && currentPosition?.lng && (
                    <AnimatedMarker
                        position={[currentPosition.lat, currentPosition.lng]}
                        icon={vehicleIcon}
                        duration={2000}
                    />
                )}

            </MapContainer>

            {/* Control Panel */}
            <div className="absolute top-4 right-4 z-[1000] p-4 bg-white shadow-xl rounded-lg w-full max-w-xs md:max-w-sm">
                <h2 className="text-lg font-bold mb-3">Vehicle Status</h2>
                <div className="space-y-1 text-sm">
                    <p>Coordinate: <span className="font-mono text-blue-600">{currentPosition.lat?.toFixed(6)}, {currentPosition.lng?.toFixed(6)}</span></p>
                    <p>Timestamp:
                        <span className="font-medium text-gray-700">
                            {currentPosition.timestamp ? new Date(currentPosition.timestamp).toLocaleTimeString() : 'N/A'}
                        </span>
                    </p>
                    <p>Speed: <span className="font-medium text-gray-700">{calculateSpeedKmH(currentIndex, routeData)} km/h</span></p>
                </div>

                <div className="mt-4 flex gap-2">
                    <button
                        onClick={togglePlay}
                        className="flex-1 px-4 py-2 text-white font-semibold rounded-lg transition"
                        style={{ backgroundColor: isPlaying ? '#ef4444' : '#22c55e' }}
                    >
                        {isPlaying ? 'Pause' : 'Play'}
                    </button>
                    <button
                        onClick={resetSimulation}
                        className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition"
                    >
                        Reset
                    </button>
                </div>
            </div>

        </div>
    );
}
