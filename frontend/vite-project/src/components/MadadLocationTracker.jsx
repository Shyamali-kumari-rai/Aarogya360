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
  general: "aarogya360_landmark_general",
  homeCoords: "aarogya360_coords_home",
  officeCoords: "aarogya360_coords_office",
  normalCoords: "suraksha_madad_location",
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

  const activePresetRef = useRef(activePreset);
  activePresetRef.current = activePreset;

  // Home / Office Quick Presets (Stored offline in localStorage)
  const [generalLandmark, setGeneralLandmark] = useState(() => {
    try {
      return (
        localStorage.getItem(PRESET_STORAGE_KEYS.general) ||
        localStorage.getItem("suraksha_madad_landmark") ||
        (!activePreset ? landmark : "") ||
        ""
      );
    } catch {
      return landmark || "";
    }
  });

  const [homeAddress, setHomeAddress] = useState(() => {
    try {
      return (
        localStorage.getItem(PRESET_STORAGE_KEYS.home) ||
        (activePreset === "home" ? landmark : "") ||
        ""
      );
    } catch {
      return "";
    }
  });

  const [officeAddress, setOfficeAddress] = useState(() => {
    try {
      return (
        localStorage.getItem(PRESET_STORAGE_KEYS.office) ||
        (activePreset === "office" ? landmark : "") ||
        ""
      );
    } catch {
      return "";
    }
  });

  const handleSelectPreset = (key) => {
    // If clicking the active preset, deselect it (toggle off)
    const nextKey = activePreset === key ? "" : key;
    if (onPresetChange) onPresetChange(nextKey);
    try {
      if (nextKey) {
        localStorage.setItem(PRESET_STORAGE_KEYS.active, nextKey);
      } else {
        localStorage.removeItem(PRESET_STORAGE_KEYS.active);
      }
    } catch {}

    if (nextKey === "home") {
      setLandmark(homeAddress);
      const coordKey = PRESET_STORAGE_KEYS.homeCoords;
      try {
        const raw = localStorage.getItem(coordKey);
        if (raw) {
          const savedCoords = JSON.parse(raw);
          if (savedCoords && savedCoords.lat != null && savedCoords.lng != null) {
            setLocation(savedCoords);
            if (markerRef.current) markerRef.current.setLatLng([savedCoords.lat, savedCoords.lng]);
            if (mapInstanceRef.current) mapInstanceRef.current.setView([savedCoords.lat, savedCoords.lng], 16, { animate: true });
          }
        }
      } catch {}

      if (onToast) {
        onToast(isHi ? "घर का पता चुना गया (SMS में जुड़ेगा)" : "Home address selected (added to SMS)");
      }
    } else if (nextKey === "office") {
      setLandmark(officeAddress);
      const coordKey = PRESET_STORAGE_KEYS.officeCoords;
      try {
        const raw = localStorage.getItem(coordKey);
        if (raw) {
          const savedCoords = JSON.parse(raw);
          if (savedCoords && savedCoords.lat != null && savedCoords.lng != null) {
            setLocation(savedCoords);
            if (markerRef.current) markerRef.current.setLatLng([savedCoords.lat, savedCoords.lng]);
            if (mapInstanceRef.current) mapInstanceRef.current.setView([savedCoords.lat, savedCoords.lng], 16, { animate: true });
          }
        }
      } catch {}

      if (onToast) {
        onToast(isHi ? "दफ़्तर का पता चुना गया (SMS में जुड़ेगा)" : "Office address selected (added to SMS)");
      }
    } else {
      // DESELECTED -> Switch back to normal mode (general landmark & normal location)
      setLandmark(generalLandmark);
      try {
        const raw = localStorage.getItem(PRESET_STORAGE_KEYS.normalCoords);
        if (raw) {
          const savedCoords = JSON.parse(raw);
          if (savedCoords && savedCoords.lat != null && savedCoords.lng != null) {
            setLocation(savedCoords);
            if (markerRef.current) markerRef.current.setLatLng([savedCoords.lat, savedCoords.lng]);
            if (mapInstanceRef.current) mapInstanceRef.current.setView([savedCoords.lat, savedCoords.lng], 16, { animate: true });
          }
        }
      } catch {}

      if (onToast) {
        onToast(isHi ? "सामान्य मोड: करंट लाइव GPS लोकेशन भेजी जाएगी" : "Normal mode: Current live GPS will be sent");
      }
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
    } else {
      setGeneralLandmark(val);
      try {
        localStorage.setItem(PRESET_STORAGE_KEYS.general, val);
        localStorage.setItem("suraksha_madad_landmark", val);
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

      const currentPreset = activePresetRef.current;
      const coordKey =
        currentPreset === "office"
          ? PRESET_STORAGE_KEYS.officeCoords
          : currentPreset === "home"
          ? PRESET_STORAGE_KEYS.homeCoords
          : PRESET_STORAGE_KEYS.normalCoords;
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

      const currentPreset = activePresetRef.current;
      const coordKey =
        currentPreset === "office"
          ? PRESET_STORAGE_KEYS.officeCoords
          : currentPreset === "home"
          ? PRESET_STORAGE_KEYS.homeCoords
          : PRESET_STORAGE_KEYS.normalCoords;
      try {
        localStorage.setItem(coordKey, JSON.stringify(next));
      } catch {}
    });

    map.on("zoomend", () => {
      setZoomLevel(map.getZoom());
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;

    // Attempt initial GPS lock silently
    if (navigator.geolocation) {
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
            : "GPS is not available on this device — tap the map to set your pin."
        );
      }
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
          const currentPreset = activePresetRef.current;
          if (currentPreset && onPresetChange) {
            onPresetChange("");
            try {
              localStorage.removeItem(PRESET_STORAGE_KEYS.active);
            } catch {}
          }
          try {
            localStorage.setItem(PRESET_STORAGE_KEYS.normalCoords, JSON.stringify(next));
          } catch {}
          onToast(
            isHi
              ? "करंट लाइव GPS लोकेशन लॉक हो गई!"
              : "Current live GPS location locked!"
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
            err?.code === 1
              ? isHi
                ? "लोकेशन की अनुमति नहीं मिली। कृपया ब्राउज़र में Location 'Allow' करें।"
                : "Location permission denied. Please allow location access in your browser."
              : isHi
              ? "GPS सिग्नल नहीं मिला। मैप पर टैप करके सटीक पिन सेट करें।"
              : "Could not get GPS signal. Tap the map to set exact pin.";
          setGpsWarning(msg);
          onToast(msg);
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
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
      : locSource === "ip"
      ? isHi
        ? "नेटवर्क GPS"
        : "Network GPS"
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
              title={
                activePreset === "home"
                  ? isHi
                    ? "हटाने के लिए दोबारा टैप करें"
                    : "Tap again to deselect"
                  : isHi
                  ? "घर का पता चुनें"
                  : "Select Home"
              }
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
              title={
                activePreset === "office"
                  ? isHi
                    ? "हटाने के लिए दोबारा टैप करें"
                    : "Tap again to deselect"
                  : isHi
                  ? "दफ़्तर का पता चुनें"
                  : "Select Office"
              }
            >
              <BuildingOfficeIcon size={13} />
              <span>{isHi ? "दफ़्तर" : "Office"}</span>
              {officeAddress?.trim() && <span className="madad-preset-dot" title={isHi ? "पता सहेजा हुआ है" : "Address saved"} />}
            </button>
          </div>
        </div>

        <div className="madad-landmark-input-wrap">
          <span className="madad-landmark-input-icon" aria-hidden="true">
            {activePreset === "home" ? (
              <HomeIcon size={16} />
            ) : activePreset === "office" ? (
              <BuildingOfficeIcon size={16} />
            ) : (
              <MapPinIcon size={16} />
            )}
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
                : activePreset === "office"
                ? isHi
                  ? "दफ़्तर का पता (जैसे टेक पार्क, ब्लॉक बी, 2nd फ्लोर)"
                  : "Office address (e.g. Tech Park, Block B, Sector 62)"
                : isHi
                ? "जैसे स्टेशन रोड के पास, सेक्टर 4, खड़गपुर"
                : "e.g. Near Station Road, Sector 4, Kharagpur"
            }
          />
        </div>

        <div className="madad-preset-hint">
          <span>
            {activePreset === "home"
              ? isHi
                ? "✓ घर का पता चुना गया • हटाने के लिए दोबारा Home दबाएँ (करंट GPS चलेगा)"
                : "✓ Home address selected • Tap Home again to deselect & use live GPS"
              : activePreset === "office"
              ? isHi
                ? "✓ दफ़्तर का पता चुना गया • हटाने के लिए दोबारा Office दबाएँ (करंट GPS चलेगा)"
                : "✓ Office address selected • Tap Office again to deselect & use live GPS"
              : isHi
              ? "करंट लाइव GPS सक्रिय है • सेव किया पता भेजने के लिए Home या Office चुनें"
              : "Live GPS mode active • Tap Home or Office to send a saved preset"}
          </span>
        </div>
      </div>
    </div>
  );
}
