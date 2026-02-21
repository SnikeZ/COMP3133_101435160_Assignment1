import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import resolvers from './resolvers/resolvers.js';
import schemas from './schemas/schema.js';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';




dotenv.config();

const app = express();

const connectDB = async () => {
    await mongoose.connect(process.env.MONGODB_URI);
}

async function startServer() {

    const server = new ApolloServer({
        typeDefs: schemas,
        resolvers,
        includeStacktraceInErrorResponses: false
    })

    await server.start();

    app.use('/graphql', express.json(), expressMiddleware(server));

    app.listen(process.env.PORT, async () => {
        console.log(`🚀 Server ready at http://localhost:${process.env.PORT}`);
        try {
            await connectDB()
            console.log('Connected to MongoDB Atlas');
        } catch (error) {
            console.log(`Unable to connect to DB : ${error.message}`);
        }
    })
}

startServer();