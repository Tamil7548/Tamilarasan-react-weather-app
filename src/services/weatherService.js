export const fetchWeather = async (city) => {

  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

  const response = await fetch(url);
  const data = await response.json();

  if (response.status === 401) {
    throw new Error("Invalid API Key");
  }

  if (data.cod === "404") {
    throw new Error("City not found");
  }

  return data;
};
