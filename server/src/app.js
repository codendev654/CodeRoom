import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import executionRoutes from "./routes/execution.routes.js";

import { errorMiddleware } from "./middlewares/error.middleware.js";



const app = express();

app.use(cors());
app.use(helmet());

app.use(express.json({ limit: '128kb'}));
app.use(express.urlencoded({ extended: true }));

app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: true,
    message: 'Server is running successfully'
  });
});


app.use("/api/v1/execute", executionRoutes);


app.use(errorMiddleware);



export default app;