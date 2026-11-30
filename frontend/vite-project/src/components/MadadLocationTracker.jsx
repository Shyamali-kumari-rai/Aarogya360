import React, { useState, useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapPinIcon,
  HospitalIcon,
  CopyIcon,
  ArrowUpRightIcon,
  HomeIcon,
  BuildingOfficeIcon
} from "./Icons";

const PRESET_STORAGE_KEYS = {
  home: "aarogya360_landmark_home",
  office: "aarogya360_landmark_office",
  homeCoords: "aarogya360_coords_home",
  officeCoords: "aarogya360_coords_office",
  active: "aarogya360_landmark_preset"
};

const DEFAULT_COORDS = { lat: 22.3149, lng: 87.3105 }; // Default India center / Kharagpur

// Custom inline SVG marker icon so Leaflet never breaks marker images in production builds
const createPinIcon = () =>
  L.divIcon({
    className: "suraksha-map-pin",
    html: `<svg width="32" height="42" viewBox="0 0 32 42" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 4px 6px rgba(0,0,0,0.35))">
      <path d="M16 0C7.163 0 0 7.163 0 16C0 28 16 42 16 42C16 42 32 28 32 16C32 7.163 24.837 0 16 0Z" fill="#2563EB"/>
      <circle cx="16" cy="16" r="6.5" fill="#FFFFFF"/>
    </svg>`,
    iconSize: [32, 42],
    iconAnchor: [16, 42]
  });

export default function MadadLocationTracker({
  isHi,
  location,
  setLocation,
  landmark,
  setLandmark,
  activePreset = "home",
  onPresetChange,
  onToast
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const watchIdRef = useRef(null);

  const [locating, setLocating] = useState(false);
  const [locSource, setLocSource] = useState(location ? "saved" : "unset"); // 'gps' | 'pin' | 'search' | 'saved' | 'unset'
  const [accuracy, setAccuracy] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(16);

  const [gpsWarning, setGpsWarning] = useState("");
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState("just now");

  // Home / Office Quick Presets (Stored offline in localStorage)
  const [homeAddress, setHomeAddress] = useState(() => {
    try {
      return localStorage.getItem(PRESET_STORAGE_KEYS.home) || (activePreset === "home" ? landmark : "") || "";
    } catch {
      return landmark || "";
    }
  });

  const [officeAddress, setOfficeAddress] = useState(() => {
    try {
      return localStorage.getItem(PRESET_STORAGE_KEYS.office) || (activePreset === "office" ? landmark : "") || "";
    } catch {
      return "";
    }
  });

  const handleSelectPreset = (key) => {
    if (onPresetChange) onPresetChange(key);
    try {
      localStorage.setItem(PRESET_STORAGE_KEYS.active, key);
    } catch {}

    const addressVal = key === "home" ? homeAddress : officeAddress;
    setLandmark(addressVal);

    // Coordinate handling for the selected preset
    const coordKey = key === "home" ? PRESET_STORAGE_KEYS.homeCoords : PRESET_STORAGE_KEYS.officeCoords;
    let savedCoords = null;
    try {
      const raw = localStorage.getItem(coordKey);
      if (raw) savedCoords = JSON.parse(raw);
    } catch {}

    if (savedCoords && savedCoords.lat != null && savedCoords.lng != null) {
      setLocation(savedCoords);
      if (markerRef.current) markerRef.current.setLatLng([savedCoords.lat, savedCoords.lng]);
      if (mapInstanceRef.current) mapInstanceRef.current.setView([savedCoords.lat, savedCoords.lng], 16, { animate: true });
    }

    if (onToast) {
      onToast(
        key === "home"
          ? isHi ? "घर का पता व लोकेशन चुनी गई" : "Home address & location selected"
          : isHi ? "दफ़्तर का पता व लोकेशन चुनी गई" : "Office address & location selected"
      );
    }
  };

  const handleLandmarkChange = (val) => {
    setLandmark(val);
    if (activePreset === "home") {
      setHomeAddress(val);
      try {
        localStorage.setItem(PRESET_STORAGE_KEYS.home, val);
      } catch {}
    } else if (activePreset === "office") {
      setOfficeAddress(val);
      try {
        localStorage.setItem(PRESET_STORAGE_KEYS.office, val);
      } catch {}
    }
  };

  const activeCoords = location || DEFAULT_COORDS;

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [activeCoords.lat, activeCoords.lng],
      zoom: zoomLevel,
      zoomControl: true,
      attributionControl: true
    });

    // Use Esri World Street Map tiles (zero API key, maxNativeZoom: 17 prevents "Map data not yet available" at zoom 18-19)
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri &mdash; Source: Esri, HERE, Garmin, USGS, Intermap, INCREMENT P",
        maxNativeZoom: 17,
        maxZoom: 19
      }
    ).addTo(map);

    const marker = L.marker([activeCoords.lat, activeCoords.lng], {
      draggable: true,
      icon: createPinIcon()
    }).addTo(map);

    marker.on("dragend", () => {
      const pos = marker.getLatLng();
      const next = {
        lat: Number(pos.lat.toFixed(6)),
        lng: Number(pos.lng.toFixed(6))
      };
      setLocation(next);
      setLocSource("pin");
      setAccuracy(null);
      setGpsWarning("");
      setLastUpdatedLabel(isHi ? "अभी" : "just now");

      const coordKey =
        activePreset === "office"
          ? PRESET_STORAGE_KEYS.officeCoords
          : PRESET_STORAGE_KEYS.homeCoords;
      try {
        localStorage.setItem(coordKey, JSON.stringify(next));
      } catch {}
    });

    map.on("click", (e) => {
      const next = {
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6))
      };
      marker.setLatLng([next.lat, next.lng]);
      setLocation(next);
      setLocSource("pin");
      setAccuracy(null);
      setGpsWarning("");
      setLastUpdatedLabel(isHi ? "अभी" : "just now");

      const coordKey =
        activePreset === "office"
          ? PRESET_STORAGE_KEYS.officeCoords
          : PRESET_STORAGE_KEYS.homeCoords;
      try {
        localStorage.setItem(coordKey, JSON.stringify(next));
      } catch {}
    });

    map.on("zoomend", () => {
      setZoomLevel(map.getZoom());
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;

    // Attempt initial GPS lock silently if in a secure context
    if (navigator.geolocation && window.isSecureContext) {
      requestLiveGPS(true);
    }

    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync map & marker when location changes externally (e.g. GPS or Search)
  useEffect(() => {
    if (!location || !mapInstanceRef.current || !markerRef.current) return;
    const currentPos = markerRef.current.getLatLng();
    if (
      Math.abs(currentPos.lat - location.lat) > 0.000001 ||
      Math.abs(currentPos.lng - location.lng) > 0.000001
    ) {
      markerRef.current.setLatLng([location.lat, location.lng]);
      mapInstanceRef.current.setView([location.lat, location.lng], Math.min(Math.max(mapInstanceRef.current.getZoom(), 15), 17), {
        animate: true
      });
    }
  }, [location]);

  // Request Live High-Accuracy GPS
  const requestLiveGPS = (silent = false) => {
    if (!navigator.geolocation) {
      if (!silent) {
        setGpsWarning(
          isHi
            ? "इस डिवाइस पर GPS उपलब्ध नहीं है — मैप पर टैप करके पिन सेट करें।"
            : "GPS is not available on this device — tap the map or search your area."
        );
      }
      return;
    }

    if (!window.isSecureContext) {
      const msg = isHi
        ? "मोबाइल पर HTTP लिंक होने के कारण ब्राउज़र लाइव GPS ब्लॉक कर सकता है। मैप पर टैप/ड्रैग करें या नीचे अपना इलाका/पिनकोड खोजें।"
        : "Browser blocks live GPS on non-HTTPS Wi-Fi links. Tap/drag the map pin or search your area/pincode below.";
      setGpsWarning(msg);
      if (!silent) onToast(msg);
      return;
    }

    setLocating(true);
    setGpsWarning("");

    // Clear previous watch if active
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6))
        };
        setLocation(next);
        setAccuracy(Math.round(pos.coords.accuracy || 0));
        setLocSource("gps");
        setLocating(false);
        setLastUpdatedLabel(isHi ? "लाइव" : "live");
        if (!silent) {
          const coordKey =
            activePreset === "office"
              ? PRESET_STORAGE_KEYS.officeCoords
              : PRESET_STORAGE_KEYS.homeCoords;
          try {
            localStorage.setItem(coordKey, JSON.stringify(next));
          } catch {}
          onToast(
            activePreset === "home"
              ? isHi
                ? "घर की लोकेशन GPS से लॉक हो गई!"
                : "Home location locked via GPS!"
              : isHi
                ? "दफ़्तर की लोकेशन GPS से लॉक हो गई!"
                : "Office location locked via GPS!"
          );
        }

        // Start continuous watch for exact live tracking
        watchIdRef.current = navigator.geolocation.watchPosition(
          (wPos) => {
            setLocation({
              lat: Number(wPos.coords.latitude.toFixed(6)),
              lng: Number(wPos.coords.longitude.toFixed(6))
            });
            setAccuracy(Math.round(wPos.coords.accuracy || 0));
            setLocSource("gps");
            setLastUpdatedLabel(isHi ? "लाइव" : "live");
          },
          () => {},
          { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
        );
      },
      (err) => {
        setLocating(false);
        if (!silent) {
          const msg =
            err.code === 1
              ? isHi
                ? "लोकेशन की अनुमति नहीं मिली। ब्राउज़र में Location Allow करें या मैप पर पिन सेट करें।"
                : "Location permission denied. Allow GPS in browser settings or tap the map to pin."
              : isHi
              ? "GPS सिग्नल नहीं मिला। मैप पर पिन सेट करें या इलाका खोजें।"
              : "Could not get GPS signal. Tap the map or search your area below.";
          setGpsWarning(msg);
          onToast(msg);
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  };

  const handleCopyLocation = () => {
    const coordsStr = `${activeCoords.lat.toFixed(6)}, ${activeCoords.lng.toFixed(6)}`;
    const link = `https://maps.google.com/?q=${activeCoords.lat.toFixed(6)},${activeCoords.lng.toFixed(6)}`;
    const text = landmark
      ? `${coordsStr}\n${landmark}\n${link}`
      : `${coordsStr}\n${link}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => onToast(isHi ? "लोकेशन कॉपी हो गई" : "Location copied"),
        () => onToast(isHi ? "कॉपी नहीं हुआ" : "Copy failed")
      );
    }
  };

  const badgeLabel =
    locSource === "gps"
      ? isHi
        ? "लाइव GPS"
        : "Live GPS"
      : locSource === "pin" || locSource === "search" || locSource === "saved"
      ? isHi
        ? "सटीक पिन सेट"
        : "Exact Pin Set"
      : isHi
      ? "डिफ़ॉल्ट पिन"
      : "Default Pin";

  return (
    <div className="madad-loc-box">
      {/* Top Header Row */}
      <div className="madad-loc-top">
        <div className="madad-loc-status-wrap">
          <span
            className={`madad-loc-dot ${
              locating ? "locating" : location ? "locked" : ""
            }`}
            aria-hidden="true"
          ></span>
          <b className="madad-loc-title">
            {locating
              ? isHi
                ? "लोकेशन ढूँढ रहे हैं..."
                : "Locating..."
              : location
              ? isHi
                ? "सटीक लोकेशन सेट है"
                : "Exact Location Set"
              : isHi
              ? "लोकेशन सेट करें"
              : "Set Your Location"}
          </b>
          <span className="madad-loc-pill">{badgeLabel}</span>
          <span className="madad-loc-time">• {lastUpdatedLabel}</span>
        </div>

        <button
          type="button"
          className="madad-locate-btn"
          onClick={() => requestLiveGPS(false)}
          disabled={locating}
        >
          <MapPinIcon size={15} />
          <span>{locating ? (isHi ? "खोज रहे हैं..." : "Locating...") : isHi ? "मेरी लोकेशन" : "Locate Me"}</span>
        </button>
      </div>

      {/* Coordinates Pill & Caption */}
      <div className="madad-coords-row">
        <span className="madad-coords-pill">
          {activeCoords.lat.toFixed(6)}, {activeCoords.lng.toFixed(6)}
        </span>
        <div className="madad-coords-sub">
          {gpsWarning ? (
            <span style={{ color: "#9A3412" }}>{gpsWarning}</span>
          ) : accuracy ? (
            isHi
              ? `सटीक GPS लॉक (±${accuracy}m सटीकता)।`
              : `Exact GPS coordinates locked (±${accuracy}m accuracy).`
          ) : isHi ? (
            "सटीक कोऑर्डिनेट्स लॉक और तैयार हैं।"
          ) : (
            "Exact coordinates locked and ready."
          )}
        </div>
      </div>

      {/* Interactive Map */}
      <div className="madad-map-wrap">
        <div ref={mapContainerRef} className="madad-map-canvas" />
      </div>
      <div className="madad-map-hint">
        <span>
          {isHi ? "सटीक जगह चुनने के लिए मैप पर टैप करें या पिन खींचें" : "Tap map or drag pin to adjust exact spot"}
        </span>
        <span>
          {isHi ? `स्ट्रीट व्यू (ज़ूम ${zoomLevel})` : `Street view (Zoom ${zoomLevel})`}
        </span>
      </div>

      {/* Quick Action Pills */}
      <div className="madad-loc-actions">
        <a
          className="madad-loc-action-btn"
          href={`https://maps.google.com/?q=${activeCoords.lat.toFixed(6)},${activeCoords.lng.toFixed(6)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MapPinIcon size={15} />
          <span>{isHi ? "Google Maps खोलें" : "Open Google Maps"}</span>
          <ArrowUpRightIcon size={14} />
        </a>
        <a
          className="madad-loc-action-btn"
          href={`https://www.google.com/maps/search/hospital/@${activeCoords.lat.toFixed(6)},${activeCoords.lng.toFixed(6)},15z`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <HospitalIcon size={15} />
          <span>{isHi ? "नज़दीकी अस्पताल" : "Nearest Hospital"}</span>
        </a>
        <button
          type="button"
          className="madad-loc-action-btn"
          onClick={handleCopyLocation}
        >
          <CopyIcon size={15} />
          <span>{isHi ? "लोकेशन कॉपी करें" : "Copy Location"}</span>
        </button>
      </div>



      {/* Offline Backup Landmark with Home / Office Quick Presets */}
      <div className="madad-loc-landmark">
        <div className="madad-landmark-head">
          <label htmlFor="madadLandmark" className="madad-loc-label">
            {isHi
              ? "बैकअप पहचान / पता (डिवाइस पर ऑफ़लाइन सेव रहता है)"
              : "Backup landmark / address (saved offline on device)"}
          </label>
          <div className="madad-presets-row" role="group" aria-label="Home and Office address presets">
            <button
              type="button"
              className={`madad-preset-btn ${activePreset === "home" ? "active" : ""}`}
              onClick={() => handleSelectPreset("home")}
              aria-pressed={activePreset === "home"}
            >
              <HomeIcon size={13} />
              <span>{isHi ? "घर" : "Home"}</span>
              {homeAddress?.trim() && <span className="madad-preset-dot" title={isHi ? "पता सहेजा हुआ है" : "Address saved"} />}
            </button>
            <button
              type="button"
              className={`madad-preset-btn ${activePreset === "office" ? "active" : ""}`}
              onClick={() => handleSelectPreset("office")}
              aria-pressed={activePreset === "office"}
            >
              <BuildingOfficeIcon size={13} />
              <span>{isHi ? "दफ़्तर" : "Office"}</span>
              {officeAddress?.trim() && <span className="madad-preset-dot" title={isHi ? "पता सहेजा हुआ है" : "Address saved"} />}
            </button>
          </div>
        </div>

        <div className="madad-landmark-input-wrap">
          <span className="madad-landmark-input-icon" aria-hidden="true">
            {activePreset === "home" ? <HomeIcon size={16} /> : <BuildingOfficeIcon size={16} />}
          </span>
          <input
            id="madadLandmark"
            type="text"
            value={landmark}
            onChange={(e) => handleLandmarkChange(e.target.value)}
            placeholder={
              activePreset === "home"
                ? isHi
                  ? "घर का पता (जैसे मकान नं 12, शिव मंदिर के पास, खड़गपुर)"
                  : "Home address (e.g. Flat 302, Green Park, Near Station Road)"
                : isHi
                  ? "दफ़्तर का पता (जैसे टेक पार्क, ब्लॉक बी, 2nd फ्लोर)"
                  : "Office address (e.g. Tech Park, Block B, Sector 62)"
            }
          />
        </div>

        <div className="madad-preset-hint">
          <span>
            {activePreset === "home"
              ? isHi
                ? "✓ घर का पता ऑफ़लाइन सुरक्षित है • स्विच करने के लिए बटन टैप करें"
                : "✓ Home address saved offline • Tap Office to switch"
              : isHi
                ? "✓ दफ़्तर का पता ऑफ़लाइन सुरक्षित है • स्विच करने के लिए बटन टैप करें"
                : "✓ Office address saved offline • Tap Home to switch"}
          </span>
        </div>
      </div>
    </div>
  );
}
