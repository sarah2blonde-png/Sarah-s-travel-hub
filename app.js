
// API keys: replace with your own free API keys from OpenTripMap & RapidAPI GeoDB Cities
const OPENTRIPMAP_API = 'YOUR_OPENTRIPMAP_API_KEY'; // https://opentripmap.io
const GEODB_API = 'YOUR_GEODB_API_KEY'; // https://rapidapi.com/wirefreethought/api/geodb-cities

const searchBtn = document.getElementById('searchBtn');
const cityInput = document.getElementById('cityInput');
const resultsEl = document.getElementById('results');

async function searchCity(city) {
  resultsEl.innerHTML = '<li>Searching...</li>';
  try {
    // GeoDB Cities API
    const geoRes = await fetch(`https://wft-geo-db.p.rapidapi.com/v1/geo/cities?namePrefix=${encodeURIComponent(city)}&limit=5`, {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': GEODB_API,
        'X-RapidAPI-Host': 'wft-geo-db.p.rapidapi.com'
      }
    });
    const geoData = await geoRes.json();
    const cityList = geoData.data;
    resultsEl.innerHTML = '';
    for(const c of cityList) {
      const cityName = c.city;
      const country = c.country;
      const li = document.createElement('li');
      li.innerHTML = `<strong>${cityName}, ${country}</strong><br/>Fetching attractions...`;
      resultsEl.appendChild(li);
      // OpenTripMap API for attractions/hotels near city
      const otmRes = await fetch(`https://api.opentripmap.com/0.1/en/places/radius?radius=10000&lon=${c.longitude}&lat=${c.latitude}&limit=3&apikey=${OPENTRIPMAP_API}`);
      const otmData = await otmRes.json();
      const attractions = otmData.features || [];
      li.innerHTML = `<strong>${cityName}, ${country}</strong>`;
      attractions.forEach(a => {
        const name = a.properties.name || 'Unknown';
        const kind = a.properties.kinds || '';
        li.innerHTML += `<br>• ${name} (${kind}) <a href="#" target="_blank">Book/Info</a>`;
      });
    }
  } catch(e) {
    resultsEl.innerHTML = '<li>Error fetching data. Check API keys.</li>';
    console.error(e);
  }
}

searchBtn.addEventListener('click', ()=>{
  const city = cityInput.value.trim();
  if(city) searchCity(city);
});
