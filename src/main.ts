import "./style/style.css";

const input = document.getElementById("searchInput") as HTMLInputElement;
const button = document.getElementById("search-btn") as HTMLButtonElement;
const locationName = document.getElementById("locationName") as HTMLElement;
const locationDate = document.getElementById("locationDate") as HTMLElement;
const temperature = document.getElementById("temperature") as HTMLElement;

interface GeoCodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country:string;
}

interface GeoCodingResponse {
  results: GeoCodingResult[];
}

interface CurrentWeather {
  temperature: number;
  time: string;
}

interface WeatherData {
  current_weather: CurrentWeather;
}

const getCoordinates = async (coordinate: HTMLInputElement,): Promise<GeoCodingResult> => {
  const city = coordinate.value.trim();
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${city}`,
  );
  const data: GeoCodingResponse = await res.json();
  return data.results[0];
};

const getWeather = async (
    latitude: number,
    longitude: number,
): Promise<WeatherData> => {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`,
  );
  const data: WeatherData = await res.json();
  return data;

};

const displayWeather = (geocodingData: GeoCodingResult,weatherData: WeatherData,) => {
  locationName.textContent = `${geocodingData.name}, ${geocodingData.country}`
  const date = new Date(weatherData.current_weather.time);
  const formatDate = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  locationDate.textContent = formatDate;
  temperature.textContent = `${weatherData.current_weather.temperature}°`;
};

button.addEventListener("click", async () => {
  try {
    const geocodingData = await getCoordinates(input);
    const WeaterData = await getWeather(geocodingData.latitude,geocodingData.longitude);
    displayWeather(geocodingData, WeaterData);
  } catch (err: unknown) {
    console.log(err);
  }
});
