import express from 'express';
import alertRoutes from './routes/alertRoutes';


const app = express();

app.use(express.json());

app.use('/api/v1', alertRoutes);

app.listen(3000, () => {
  console.log('Server running on port 3000');
});