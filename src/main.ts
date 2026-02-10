import "./style/style.css";

const input = document.getElementById("searchInput") as HTMLInputElement;
const button = document.getElementById("search-btn") as HTMLButtonElement;
const locationName = document.getElementById("locationName") as HTMLElement;
const locationDate = document.getElementById("locationDate") as HTMLElement;
const temperature = document.getElementById("temperature") as HTMLElement;

const block_1 = document.getElementById("block_1") as HTMLElement;
const block_2 = document.getElementById("block_2") as HTMLElement;
const block_3 = document.getElementById("block_3") as HTMLElement;
const block_4 = document.getElementById("block_4") as HTMLElement;

const codeImg = document.getElementById("codeImg") as HTMLImageElement;

const retryButton = document.querySelector('.btnRetry') as HTMLElement;

interface GeoCodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country:string;
}

interface GeoCodingResponse {
  results: GeoCodingResult[];
}

interface WeatherData {
  current:{
    weather_code:number;
    time:string;
    temperature_2m:number;
    relative_humidity_2m:number;
    wind_speed_10m:number;
    precipitation:number;
    apparent_temperature:number;
  }
  daily:{
    weather_code:number[];
    time:string[];
    temperature_2m_min:number[];
    temperature_2m_max:number[];
  }
}

const getWeatherImage = (code: number): string => {
  if (code === 0 || code === 1)
    return "assets/images/icon-sunny.webp";

  if (code === 2)
    return "assets/images/icon-partly-cloudy.webp";

  if (code === 3)
    return "assets/images/icon-overcast.webp";

  if (code === 45 || code === 48)
    return "assets/images/icon-fog.webp";

  if (code >= 51 && code <= 55)
    return "assets/images/icon-drizzle.webp";

  if (code >= 61 && code <= 65)
    return "assets/images/icon-rain.webp";

  if (code >= 71 && code <= 77)
    return "assets/images/icon-snow.webp";

  if (code >= 95)
    return "assets/images/icon-storm.webp";

  return "assets/images/icon-sunny.webp";
};

const handleForecast = (weatherData:WeatherData) =>{
  const forecastBlocks = document.querySelectorAll(".forecast") as NodeListOf<HTMLElement>;

  forecastBlocks.forEach((block, index)=>{
    const forecasName = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    const dateStr = weatherData.daily.time[index];
    const [year,month,day] = dateStr.split("-").map(Number)
    const dateObj = new Date(year,month -1,day)
    const weekday = forecasName[dateObj.getDay()]

    const codeImg = weatherData.daily.weather_code[index];
    const icon = getWeatherImage(codeImg);

    const tempMin = weatherData.daily.temperature_2m_min[index];
    const tempMax = weatherData.daily.temperature_2m_max[index];

    block.innerHTML =
    `<h5>${weekday}</h5>
    <img src="${icon}" alt="icon_${index}">
    <div>${tempMin}° ${tempMax}°</div>`;
  });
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
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min&current=weather_code,temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation&timezone=auto`,
  );
  const data: WeatherData = await res.json();
  return data;
};

const displayWeather = (geocodingData: GeoCodingResult,weatherData: WeatherData,) => {
  locationName.textContent = `${geocodingData.name}, ${geocodingData.country}`
  const date = new Date(weatherData.current.time);
  const formatDate = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  locationDate.textContent = formatDate;
  codeImg.src = getWeatherImage(weatherData.current.weather_code);
  temperature.textContent = `${weatherData.current.temperature_2m}°`;
  block_1.textContent = `${weatherData.current.apparent_temperature}°`;
  block_2.textContent = `${weatherData.current.relative_humidity_2m} %`;
  block_3.textContent = `${weatherData.current.wind_speed_10m}km/h`;
  block_4.textContent = `${weatherData.current.precipitation} mm`;
  //
  // handleForecast(weatherData.daily.time);
  handleForecast(weatherData);
};

button.addEventListener("click", async () => {
  try {
    const geocodingData = await getCoordinates(input);
    const WeaterData = await getWeather(geocodingData.latitude,geocodingData.longitude);
    displayWeather(geocodingData, WeaterData);
    input.value = "";
  } catch (err: unknown) {
    const section = document.querySelector(".first-section") as HTMLElement;
    const main_content = document.querySelector(".main-content") as HTMLElement;
    main_content.style.display = "none";
    section.style.display = "none";
    const error = document.querySelector(".error") as HTMLElement;
    error.style.display = "grid";
    input.value = "";
  }
});

retryButton.addEventListener("click", () => {
  window.location.reload();
});
