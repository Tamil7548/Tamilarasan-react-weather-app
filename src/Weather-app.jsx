import { useState, useEffect, useCallback } from "react";

const WMO_CODES = {
  0: { label: "Clear Sky", icon: "☀️" },
  1: { label: "Mainly Clear", icon: "🌤️" },
  2: { label: "Partly Cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Foggy", icon: "🌫️" },
  48: { label: "Icy Fog", icon: "🌫️" },
  51: { label: "Light Drizzle", icon: "🌦️" },
  53: { label: "Drizzle", icon: "🌦️" },
  55: { label: "Heavy Drizzle", icon: "🌧️" },
  61: { label: "Slight Rain", icon: "🌧️" },
  63: { label: "Rain", icon: "🌧️" },
  65: { label: "Heavy Rain", icon: "🌧️" },
  71: { label: "Slight Snow", icon: "🌨️" },
  73: { label: "Snow", icon: "❄️" },
  75: { label: "Heavy Snow", icon: "❄️" },
  80: { label: "Rain Showers", icon: "🌦️" },
  81: { label: "Showers", icon: "🌧️" },
  82: { label: "Heavy Showers", icon: "⛈️" },
  85: { label: "Snow Showers", icon: "🌨️" },
  86: { label: "Heavy Snow Showers", icon: "❄️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
  96: { label: "Thunderstorm + Hail", icon: "⛈️" },
  99: { label: "Heavy Thunderstorm", icon: "⛈️" },
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getWindDirection(deg) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

function StatCard({ label, value, unit, icon, color }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: "20px",
      padding: "20px",
      backdropFilter: "blur(10px)",
      position: "relative",
      overflow: "hidden",
      transition: "transform 0.2s, background 0.2s",
    }}
    onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.08)"}
    onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
    >
      <div style={{ fontSize: "22px", marginBottom: "8px" }}>{icon}</div>
      <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "6px" }}>{label}</div>
      <div style={{ fontSize: "26px", fontWeight: "700", fontFamily: "'Syne', sans-serif", color: color || "#fff" }}>
        {value}<span style={{ fontSize: "14px", fontWeight: "400", marginLeft: "4px", color: "rgba(255,255,255,0.5)" }}>{unit}</span>
      </div>
    </div>
  );
}

export default function WeatherApp() {
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [locationName, setLocationName] = useState("");
  const [animKey, setAnimKey] = useState(0);

  const fetchWeather = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    setWeather(null);

    try {
      // Step 1: Geocoding
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
      );
      const geoData = await geoRes.json();
      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("Location not found. Try a city or country name.");
      }

      const { latitude, longitude, name, country, admin1 } = geoData.results[0];
      const displayName = [name, admin1, country].filter(Boolean).join(", ");
      setLocationName(displayName);

      // Step 2: Weather
      const wRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
        `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weathercode,surface_pressure,visibility,uv_index` +
        `&daily=weathercode,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum` +
        `&timezone=auto&forecast_days=7`
      );
      const wData = await wRes.json();
      setWeather(wData);
      setAnimKey(k => k + 1);
    } catch (e) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleKey = (e) => {
    if (e.key === "Enter") fetchWeather();
  };

  const cur = weather?.current;
  const daily = weather?.daily;
  const wmo = cur ? (WMO_CODES[cur.weathercode] || { label: "Unknown", icon: "🌡️" }) : null;

  const bgGradient = cur
    ? cur.weathercode === 0 || cur.weathercode === 1
      ? "radial-gradient(ellipse at 20% 50%, #0f2027 0%, #203a43 50%, #2c5364 100%)"
      : cur.weathercode >= 61 && cur.weathercode <= 99
      ? "radial-gradient(ellipse at 20% 50%, #0a0a1a 0%, #1a1a3e 50%, #2d1b69 100%)"
      : "radial-gradient(ellipse at 20% 50%, #0d0d1a 0%, #1a1a2e 50%, #16213e 100%)"
    : "radial-gradient(ellipse at 20% 50%, #0d0d1a 0%, #1a1a2e 50%, #16213e 100%)";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=Space+Mono&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0d0d1a; }
        
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
        }
        
        .fade-up { animation: fadeUp 0.6s ease forwards; }
        .fade-up-2 { animation: fadeUp 0.6s 0.1s ease forwards; opacity: 0; }
        .fade-up-3 { animation: fadeUp 0.6s 0.2s ease forwards; opacity: 0; }
        .fade-up-4 { animation: fadeUp 0.6s 0.3s ease forwards; opacity: 0; }

        .search-input {
          background: rgba(255,255,255,0.06);
          border: 1.5px solid rgba(255,255,255,0.12);
          border-radius: 16px;
          padding: 16px 24px;
          color: #fff;
          font-size: 16px;
          font-family: 'Syne', sans-serif;
          outline: none;
          width: 100%;
          transition: border-color 0.3s, background 0.3s;
          letter-spacing: 0.5px;
        }
        .search-input::placeholder { color: rgba(255,255,255,0.3); }
        .search-input:focus {
          border-color: rgba(100, 200, 255, 0.5);
          background: rgba(255,255,255,0.1);
        }
        .search-btn {
          background: linear-gradient(135deg, #64c8ff, #a78bfa);
          border: none;
          border-radius: 16px;
          padding: 16px 28px;
          color: #fff;
          font-size: 15px;
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          cursor: pointer;
          letter-spacing: 1px;
          transition: opacity 0.2s, transform 0.2s;
          white-space: nowrap;
        }
        .search-btn:hover { opacity: 0.85; transform: translateY(-1px); }
        .search-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

        .day-card {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 18px;
          padding: 16px 12px;
          text-align: center;
          flex: 1;
          min-width: 80px;
          transition: background 0.2s, transform 0.2s;
          cursor: default;
        }
        .day-card:hover {
          background: rgba(255,255,255,0.09);
          transform: translateY(-4px);
        }
        
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 3px; }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: bgGradient,
        transition: "background 1.5s ease",
        fontFamily: "'Syne', sans-serif",
        color: "#fff",
        padding: "40px 20px",
        overflowX: "hidden",
      }}>
        {/* Decorative orbs */}
        <div style={{
          position: "fixed", top: "-100px", right: "-100px", width: "400px", height: "400px",
          background: "radial-gradient(circle, rgba(100,200,255,0.08) 0%, transparent 70%)",
          borderRadius: "50%", pointerEvents: "none",
          animation: "pulse 6s infinite",
        }} />
        <div style={{
          position: "fixed", bottom: "-150px", left: "-100px", width: "500px", height: "500px",
          background: "radial-gradient(circle, rgba(167,139,250,0.07) 0%, transparent 70%)",
          borderRadius: "50%", pointerEvents: "none",
          animation: "pulse 8s 2s infinite",
        }} />

        <div style={{ maxWidth: "900px", margin: "0 auto", position: "relative", zIndex: 1 }}>
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "48px" }}>
            <div style={{
              fontSize: "12px",
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "rgba(100,200,255,0.7)",
              marginBottom: "12px",
              fontFamily: "'Space Mono', monospace",
            }}>
              Live Weather Intelligence
            </div>
            <h1 style={{
              fontSize: "clamp(36px, 6vw, 64px)",
              fontWeight: "800",
              lineHeight: 1.1,
              background: "linear-gradient(135deg, #fff 40%, rgba(100,200,255,0.7))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: "-1px",
            }}>
              Weather Dashboard
            </h1>
          </div>

          {/* Search */}
          <div style={{ display: "flex", gap: "12px", marginBottom: "40px" }}>
            <input
              className="search-input"
              type="text"
              placeholder="Enter city, state or country name..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKey}
            />
            <button
              className="search-btn"
              onClick={fetchWeather}
              disabled={loading || !query.trim()}
            >
              {loading ? "..." : "Search"}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: "rgba(255,80,80,0.1)",
              border: "1px solid rgba(255,80,80,0.3)",
              borderRadius: "16px",
              padding: "16px 20px",
              color: "#ff9090",
              marginBottom: "32px",
              fontFamily: "'Space Mono', monospace",
              fontSize: "14px",
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div style={{ textAlign: "center", padding: "60px" }}>
              <div style={{
                width: "48px", height: "48px",
                border: "3px solid rgba(255,255,255,0.1)",
                borderTop: "3px solid #64c8ff",
                borderRadius: "50%",
                margin: "0 auto 16px",
                animation: "spin 1s linear infinite",
              }} />
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", letterSpacing: "2px" }}>
                FETCHING WEATHER DATA
              </div>
            </div>
          )}

          {/* Weather Data */}
          {weather && cur && (
            <div key={animKey}>
              {/* Location + Main Temp */}
              <div className="fade-up" style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "28px",
                padding: "36px",
                marginBottom: "20px",
                backdropFilter: "blur(20px)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "24px",
              }}>
                <div>
                  <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "8px", fontFamily: "'Space Mono', monospace" }}>
                    📍 {locationName}
                  </div>
                  <div style={{ fontSize: "clamp(72px, 12vw, 110px)", fontWeight: "800", lineHeight: 1, letterSpacing: "-4px" }}>
                    {Math.round(cur.temperature_2m)}
                    <span style={{ fontSize: "40px", color: "rgba(255,255,255,0.4)", fontWeight: "400" }}>°C</span>
                  </div>
                  <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "18px", marginTop: "8px" }}>
                    {wmo.label}
                  </div>
                  <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "13px", marginTop: "6px", fontFamily: "'Space Mono', monospace" }}>
                    Feels like {Math.round(cur.apparent_temperature)}°C
                  </div>
                </div>
                <div style={{ fontSize: "clamp(80px, 14vw, 120px)", animation: "float 4s ease-in-out infinite", lineHeight: 1 }}>
                  {wmo.icon}
                </div>
              </div>

              {/* Stat Cards */}
              <div className="fade-up-2" style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                gap: "14px",
                marginBottom: "20px",
              }}>
                <StatCard label="Humidity" value={cur.relative_humidity_2m} unit="%" icon="💧" color="#64c8ff" />
                <StatCard label="Wind" value={Math.round(cur.wind_speed_10m)} unit="km/h" icon="🌬️" color="#a78bfa" />
                <StatCard label="Direction" value={getWindDirection(cur.wind_direction_10m)} unit="" icon="🧭" color="#fbbf24" />
                <StatCard label="Pressure" value={Math.round(cur.surface_pressure)} unit="hPa" icon="📊" color="#34d399" />
                {cur.uv_index !== undefined && (
                  <StatCard label="UV Index" value={cur.uv_index} unit="" icon="☀️" color="#f87171" />
                )}
              </div>

              {/* 7-Day Forecast */}
              {daily && (
                <div className="fade-up-3" style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "24px",
                  padding: "28px",
                  backdropFilter: "blur(10px)",
                  marginBottom: "20px",
                }}>
                  <div style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", color: "rgba(255,255,255,0.4)", marginBottom: "20px", fontFamily: "'Space Mono', monospace" }}>
                    7-Day Forecast
                  </div>
                  <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "4px" }}>
                    {daily.time.map((date, i) => {
                      const d = new Date(date);
                      const code = daily.weathercode[i];
                      const info = WMO_CODES[code] || { icon: "🌡️", label: "" };
                      const isToday = i === 0;
                      return (
                        <div key={date} className="day-card" style={{
                          background: isToday ? "rgba(100,200,255,0.1)" : "rgba(255,255,255,0.04)",
                          border: isToday ? "1px solid rgba(100,200,255,0.25)" : "1px solid rgba(255,255,255,0.08)",
                        }}>
                          <div style={{ fontSize: "11px", color: isToday ? "#64c8ff" : "rgba(255,255,255,0.4)", letterSpacing: "1px", marginBottom: "10px", fontFamily: "'Space Mono', monospace" }}>
                            {isToday ? "TODAY" : DAYS[d.getDay()]}
                          </div>
                          <div style={{ fontSize: "28px", marginBottom: "10px" }}>{info.icon}</div>
                          <div style={{ fontSize: "15px", fontWeight: "700" }}>{Math.round(daily.temperature_2m_max[i])}°</div>
                          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", marginTop: "4px" }}>{Math.round(daily.temperature_2m_min[i])}°</div>
                          {daily.precipitation_sum[i] > 0 && (
                            <div style={{ fontSize: "10px", color: "#64c8ff", marginTop: "6px", fontFamily: "'Space Mono', monospace" }}>
                              {daily.precipitation_sum[i]}mm
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sunrise / Sunset */}
              {daily && (
                <div className="fade-up-4" style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "14px",
                }}>
                  <div style={{
                    background: "linear-gradient(135deg, rgba(251,191,36,0.1), rgba(249,115,22,0.05))",
                    border: "1px solid rgba(251,191,36,0.15)",
                    borderRadius: "20px",
                    padding: "20px",
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                  }}>
                    <div style={{ fontSize: "36px" }}>🌅</div>
                    <div>
                      <div style={{ fontSize: "11px", letterSpacing: "2px", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", fontFamily: "'Space Mono', monospace" }}>Sunrise</div>
                      <div style={{ fontSize: "22px", fontWeight: "700", marginTop: "4px" }}>
                        {new Date(daily.sunrise[0]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                  <div style={{
                    background: "linear-gradient(135deg, rgba(167,139,250,0.1), rgba(236,72,153,0.05))",
                    border: "1px solid rgba(167,139,250,0.15)",
                    borderRadius: "20px",
                    padding: "20px",
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                  }}>
                    <div style={{ fontSize: "36px" }}>🌇</div>
                    <div>
                      <div style={{ fontSize: "11px", letterSpacing: "2px", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", fontFamily: "'Space Mono', monospace" }}>Sunset</div>
                      <div style={{ fontSize: "22px", fontWeight: "700", marginTop: "4px" }}>
                        {new Date(daily.sunset[0]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Footer */}
              <div style={{
                textAlign: "center",
                marginTop: "32px",
                color: "rgba(255,255,255,0.2)",
                fontSize: "11px",
                fontFamily: "'Space Mono', monospace",
                letterSpacing: "1px",
              }}>
                Powered by Open-Meteo · Free & No API Key Required
              </div>
            </div>
          )}

          {/* Empty state */}
          {!weather && !loading && !error && (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "rgba(255,255,255,0.25)" }}>
              <div style={{ fontSize: "64px", marginBottom: "16px", animation: "float 4s ease-in-out infinite" }}>🌍</div>
              <div style={{ fontSize: "16px", letterSpacing: "1px" }}>Enter a location above to get started</div>
              <div style={{ fontSize: "12px", marginTop: "8px", fontFamily: "'Space Mono', monospace" }}>
                Try: "Mumbai", "Karnataka", "Japan", "New York"
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
