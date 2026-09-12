import app from './app.js';
import dotenv from 'dotenv';
import { connectMongoDatabase } from './config/db.js';
import { v2 as cloudinary } from "cloudinary";

dotenv.config({path:'backend/config/config.env'});
connectMongoDatabase();
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
});

// handle uncaught exception errors
process.on('uncaughtException', (err)=>{
    console.log(`Error: ${err.message}`);
    console.log(`Server is shutting doen due to uncaught exception`);
    process.exit(1);
})

const port = process.env.PORT || 3000;

const server = app.listen(port, ()=>{
    console.log(`Server is running on port ${port}`);
    
})
console.log();

// handle unhandled promise errors
process.on('unhandledRejection', (err)=>{
    console.log(`Error: ${err.message}`);
    console.log(`Server is shutting down, due to unhandled promise rejection`);
    server.close(()=>{
        process.exit(1)
    })
})