function WeatherCard({data}){

  return(
    <div>

      <h2>{data.name}</h2>

      <h3>{data.main.temp} °C</h3>

      <p>{data.weather[0].description}</p>

      <p>Humidity: {data.main.humidity}</p>
      <p>Wind: {data.wind.speed}</p>

    </div>
  )
}

export default WeatherCard;
