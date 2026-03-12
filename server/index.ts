import express, { type Request, type Response } from 'express';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();
// now the process can see the variables in .env
// console.log(process.env.DB_HOST);

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/', async (req: Request, res: Response) => {
  res.send('Welcome to the Comedy Stand-up API!');
});

//comedy endpoint
app.get('/comedy/upcoming', async (req: Request, res: Response) => {
  const cityParam = req.query.city;
  const city = typeof cityParam === 'string' ? cityParam : Array.isArray(cityParam) ? cityParam[0] : 'London';
  const apiKey = process.env.API_KEY;

  if (!apiKey) {
    res.status(500).json({ error: 'API_KEY not configured' });
    return;
  }

  try {
    const response = await axios.get('https://app.ticketmaster.com/discovery/v2/events.json', {
      params: {
        classificationName: 'comedy',
        city,
        apikey: apiKey,
        size: 10,
        sort: 'date,asc'
      }
    });

    const events = response.data._embedded?.events || [];

    // Simplifying the data so app doesn't get 500 lines of Ticketmaster junk
    const simplifiedShows = events.map((event: any) => ({
      id: event.id,
      name: event.name,
      date: event.dates?.start?.localDate,
      venue: event._embedded?.venues?.[0]?.name || 'TBA',
      url: event.url
    }));
    
    res.json({
      city,
      total_found: simplifiedShows.length,
      shows: simplifiedShows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch comedy shows' });
  }
});


app.listen(PORT, () => {
  console.log(`⚡️ Server is running at http://localhost:${PORT}`);
});
