import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import categorizeRoute from './routes/categorize.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/', categorizeRoute);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});