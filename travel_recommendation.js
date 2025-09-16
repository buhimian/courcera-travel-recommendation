// Listen for keydown events on the search input to show recommendations live
document.addEventListener('DOMContentLoaded', function() {
  const input = document.getElementById('searchInput');
  if (input) {
    input.addEventListener('input', searchRecommendations);
  }
});
function searchRecommendations() {
  const keyword = document.getElementById('searchInput').value.trim().toLowerCase();
  fetch('travel_recommendation_api.json')
    .then(response => {
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    })
    .then(data => {
      // Flatten all cities from all countries
      const allCities = data.countries.flatMap(country => country.cities.map(city => ({
        ...city,
        country: country.name
      })));

      // Define keyword variations
      const beachKeywords = ['beach', 'beaches'];
      const templeKeywords = ['temple', 'temples'];
      const countryKeywords = data.countries.map(c => c.name.toLowerCase());

      // Find matches and always show at least two for beach, temple, or country
      let results = [];
      if (beachKeywords.some(k => keyword.includes(k))) {
        results = allCities.filter(city => city.description.toLowerCase().includes('beach')).slice(0, 2);
      } else if (templeKeywords.some(k => keyword.includes(k))) {
        results = allCities.filter(city => city.description.toLowerCase().includes('temple')).slice(0, 2);
      } else if (countryKeywords.some(k => keyword.includes(k))) {
        results = allCities.filter(city => city.country.toLowerCase().includes(keyword)).slice(0, 2);
      } else {
        // General search: match city name or description
        results = allCities.filter(city =>
          city.name.toLowerCase().includes(keyword) ||
          city.description.toLowerCase().includes(keyword)
        );
      }
      displayRecommendations(results);
    })
    .catch(error => {
      console.error('Error fetching recommendations:', error);
    });
}

function displayRecommendations(results) {
  let container = document.getElementById('recommendationResults');
  if (!container) {
    container = document.createElement('div');
    container.id = 'recommendationResults';
    container.style.position = 'fixed';
    container.style.top = '90px';
    container.style.right = '32px';
  container.style.width = '555px';
  container.style.height = '510px';
    container.style.overflowY = 'auto';
    container.style.background = '#fff';
    container.style.borderRadius = '16px';
    container.style.boxShadow = '0 2px 24px rgba(25, 118, 210, 0.18)';
    container.style.padding = '16px';
    container.style.textAlign = 'center';
    container.style.zIndex = '2000';
    container.style.opacity = '0';
    container.style.transform = 'translateX(60px)';
    container.style.transition = 'opacity 0.4s, transform 0.4s';
    document.body.appendChild(container);
    setTimeout(() => {
      container.style.opacity = '1';
      container.style.transform = 'translateX(0)';
    }, 10);
  } else {
    container.style.opacity = '1';
    container.style.transform = 'translateX(0)';
  }
  container.innerHTML = '';
  if (results.length === 0) {
    container.innerHTML = '<p style="color:#222;font-size:1.2em;">No recommendations found.</p>';
    return;
  }
  // Map country names to time zones
  const countryTimeZones = {
    'Australia': 'Australia/Sydney',
    'Japan': 'Asia/Tokyo',
    'Brazil': 'America/Sao_Paulo',
    'United States': 'America/New_York',
    'India': 'Asia/Kolkata',
    'France': 'Europe/Paris',
    'Italy': 'Europe/Rome',
    'United Kingdom': 'Europe/London',
    // Add more mappings as needed
  };

  results.forEach(city => {
    const card = document.createElement('div');
    card.style.background = 'rgba(25,118,210,0.07)';
    card.style.borderRadius = '12px';
    card.style.boxShadow = '0 2px 12px rgba(25, 118, 210, 0.10)';
    card.style.padding = '18px 32px';
    card.style.margin = '18px auto';
    card.style.color = '#222';
    card.style.maxWidth = '520px';
    card.style.textAlign = 'left';

    // Get time zone for country
    const tz = countryTimeZones[city.country] || 'UTC';
    const options = { timeZone: tz, hour12: true, hour: 'numeric', minute: 'numeric', second: 'numeric' };
    const localTime = new Date().toLocaleTimeString('en-US', options);

    card.innerHTML = `
      <h3 style=\"margin-bottom:8px;\">${city.name}</h3>
      <img src=\"${city.imageUrl}\" alt=\"${city.name}\" style=\"width:100%;height:320px;border-radius:12px;margin-bottom:16px;object-fit:cover;display:block;\" />
      <p style=\"margin-bottom:8px;\">${city.description}</p>
      <span style=\"font-size:0.95em;color:#1976d2;\">${city.country}</span><br>
      <span style=\"font-size:0.95em;color:#1976d2;\">Local Time: ${localTime}</span>
    `;
    container.appendChild(card);
  });
}
function resetSearch() {
  document.getElementById('searchInput').value = '';
  const container = document.getElementById('recommendationResults');
  if (container) {
    container.innerHTML = '';
    container.style.opacity = '0';
    setTimeout(() => {
      if (container.parentNode) container.parentNode.removeChild(container);
    }, 400);
  }
}
