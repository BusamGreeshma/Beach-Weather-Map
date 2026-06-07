import express from 'express';
import path from 'path';
import fetch from 'node-fetch';
import { fileURLToPath } from 'url';

const app = express();
const port = 5000;

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// API Key for Tomorrow.io
const apiKey = 'lDvCg9k5yfW8XJIeW2iMcwTV35ZZ2fn0';

// Beaches data
const beaches = [
    { id: 1, name: 'Goa Beach', latitude: 15.2993, longitude: 74.124 },
    { id: 2, name: 'Kerala Beach', latitude: 10.8505, longitude: 76.2711 },
    { id: 3, name: 'Andaman Beach', latitude: 11.7401, longitude: 92.6586 },
    { id: 4, name: 'Kochi Beach', latitude: 9.9312, longitude: 76.2673 }, // New beach
    { id: 5, name: 'Pondicherry Beach', latitude: 11.9416, longitude: 79.8083 }, // New beach
    { id: 6, name: 'Mumbai Beach', latitude: 19.0760, longitude: 72.8777 } // New beach
];

// Serve static files (your frontend files)
app.use(express.static(path.join(__dirname, '../FRONTEND')));  // Static files path

// Endpoint to fetch dynamic weather data for each beach
// Endpoint to fetch dynamic weather data for each beach
app.get('/api/beaches', async (req, res) => {
    try {
        const beachWeatherData = await Promise.all(beaches.map(async (beach) => {
            const weatherUrl = `https://api.tomorrow.io/v4/weather/realtime?location=${beach.latitude},${beach.longitude}&apikey=${apiKey}&fields=temperature,humidity,precipitationProbability,windSpeed,windGust,cloudCover`;

            const weatherResponse = await fetch(weatherUrl);
            const weatherData = await weatherResponse.json();

            if (weatherData.data && weatherData.data.values) {
                const { temperature, humidity, precipitationProbability, windSpeed, windGust,cloudCover } = weatherData.data.values;

                // Calculate recreational suitability
                let recreationalSuitability = 'Good'; // Default value
                if (windSpeed > 10 || windGust > 15 || cloudCover > 0.5 || temperature < 15 || temperature > 35) {
                    recreationalSuitability = 'Poor';
                } else if (windSpeed > 5 || cloudCover > 0.3 || temperature < 20 || temperature > 30) {
                    recreationalSuitability = 'Moderate';
                }

                return {
                    id: beach.id,
                    name: beach.name,
                    latitude: beach.latitude,
                    longitude: beach.longitude,
                    temperature,
                    humidity,
                    precipitationProbability,
                    windSpeed,
                    windGust,
                    cloudCover,
                    recreationalSuitability
                };
            } else {
                console.log(`No weather data found for ${beach.name}`);
                return {
                    id: beach.id,
                    name: beach.name,
                    latitude: beach.latitude,
                    longitude: beach.longitude,
                    temperature: 'N/A',
                    humidity: 'N/A',
                    precipitationProbability: 'N/A',
                    windSpeed: 'N/A',
                    windGust: 'N/A',
                    cloudCover: 'N/A',
                    recreationalSuitability: 'N/A'
                };
            }
        }));

        res.json(beachWeatherData);
    } catch (error) {
        console.error('Error fetching weather data:', error);
        res.status(500).json({ error: 'Failed to fetch weather data' });
    }
});


// Route to serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../FRONTEND', 'index.html'));
});

// Start the server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
