import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

export default function MiniMap() {
  return (
    <div className="h-64 rounded-3xl overflow-hidden shadow-2xl">
      <MapContainer
        center={[28.6139, 77.2090]}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[28.6139, 77.2090]}>
          <Popup>Technician Location</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}