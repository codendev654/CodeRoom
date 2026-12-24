import app from './app.js';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { initializeWebSocketServer } from './collaboration/websocket.server.js';
import connectDB from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 3000;

const httpServer = createServer(app);
initializeWebSocketServer(httpServer);

const startServer = async () => {
    try{
        await connectDB();

        httpServer.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        }); 
    }catch(error){
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
    
}

startServer();
