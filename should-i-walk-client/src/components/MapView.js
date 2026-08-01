import React, { useEffect, useState } from 'react';
import { Paper } from '@mui/material';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, 13);
  }, [center, map]);
  return null;
}

export default function MapView({ position, onMarkerClick }) {
  const [hasLocation, setHasLocation] = useState(false);
  const [center, setCenter] = useState([51.505, -0.09]);

  useEffect(() => {
    if (position) {
      setCenter([position.lat, position.lng]);
      setHasLocation(true);
    }
  }, [position]);

  return (
    <Paper elevation={2} sx={{ borderRadius: 3, overflow: 'hidden', height: '100%', minHeight: 300 }}>
      <MapContainer center={center} zoom={13} style={{ height: '100%', minHeight: 300, width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={center} />
        {hasLocation && (
          <Marker
            position={center}
            eventHandlers={{
              click: () => onMarkerClick && onMarkerClick(),
            }}
          >
            <Popup>Your location</Popup>
          </Marker>
        )}
      </MapContainer>
    </Paper>
  );
}
