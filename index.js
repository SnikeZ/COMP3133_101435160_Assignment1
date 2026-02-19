import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';


dotenv.config();

const app = express();

const connectDB = async () => {
    await mongoose.connect(process.env.MONGODB_URI);
}

async function startServer() {

    app.listen(process.env.PORT, () => {
        console.log(`🚀 Server ready at http://localhost:${process.env.PORT}`);
        try {
            connectDB()
            console.log('Connected to MongoDB Atlas');
        } catch (error) {
            console.log(`Unable to connect to DB : ${error.message}`);
        }
    })
}

startServer();