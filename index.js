import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import resolvers from './resolvers/resolvers.js';
import schemas from './schemas/schema.js';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';
import jwt from 'jsonwebtoken';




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

    app.use('/graphql', express.json(), expressMiddleware(server, {
        context: async ({ req }) => {
            const authHeader = req.headers.authorization || '';
            const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
            if (token) {
                try {
                    const decoded = jwt.verify(token, process.env.JWT_SECRET ?? 'ebaldin');
                    return { userId: decoded.userId };
                } catch {
                    // invalid/expired token — context will have no userId
                }
            }
            return {};
        }
    }));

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