import { useEffect, useState } from 'react';

// Haversine formula to compute straight-line distance in km between two lat/lng points
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function MapView({ latitude, longitude, hotelTitle }) {
  const lat = Number(latitude);
  const lng = Number(longitude);

  const [userCoords, setUserCoords] = useState(null);
  const [geoMessage, setGeoMessage] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);

  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      setGeoMessage('Geolocation API is not supported in this browser.');
      return;
    }

    setGeoLoading(true);
    setGeoMessage('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setGeoLoading(false);
      },
      (err) => {
        setGeoLoading(false);
        setGeoMessage(err.message || 'Location access was declined.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    requestUserLocation();
  }, [lat, lng]);

  const delta = 0.02;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    bbox
  )}&layer=mapnik&marker=${lat},${lng}`;
  const osmLink = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`;

  const distanceKm = userCoords
    ? calculateDistanceKm(userCoords.lat, userCoords.lng, lat, lng)
    : null;

  return (
    <section className="map-section card-panel">
      <div className="map-header">
        <div>
          <h3>Location &amp; Map</h3>
          <p className="muted-text">
            Coordinates: {lat.toFixed(6)}, {lng.toFixed(6)}
          </p>
        </div>

        <div className="map-controls">
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={requestUserLocation}
            disabled={geoLoading}
          >
            {geoLoading ? 'Locating...' : 'Refresh My Location'}
          </button>
          <a
            href={osmLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-primary"
          >
            Open Full Map
          </a>
        </div>
      </div>

      <div className="geo-info-bar">
        {userCoords ? (
          <span>
            Your location ({userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)}) &mdash;{' '}
            <strong>{distanceKm.toFixed(1)} km</strong> away from {hotelTitle}
          </span>
        ) : (
          <span>
            {geoMessage || 'Checking your location via browser Geolocation API...'}
          </span>
        )}
      </div>

      <div className="map-frame-wrap">
        <iframe
          title={`Map showing location of ${hotelTitle}`}
          src={osmEmbedUrl}
          className="map-iframe"
          loading="lazy"
        />
      </div>
    </section>
  );
}

export default MapView;
