import app from './app.js';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { initializeWebSocketServer } from './collaboration/websocket.server.js';
dotenv.config();

const PORT = process.env.PORT || 3000;

const httpServer = createServer(app);
initializeWebSocketServer(httpServer);

httpServer.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}); 
