import User from "../models/user.js";
import { GraphQLError } from "graphql";
import bcrypt from "bcrypt";

const resolvers = {

    Query: {

    },

    Mutation: {
        signUp: async (_, { username, email, password }) => {
            // Check if user with the same email or username already exists
            const existingUser = await User.findOne({ $or: [{ email }, { username }] });
            console.log(existingUser)
            if (existingUser) {
                throw new GraphQLError('User with the same email or username already exists', {
                    extensions: { code: 'BAD_USER_INPUT' }
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = new User({
                username,
                email,
                password: hashedPassword
            })
            await newUser.save();
            return newUser;
        }
    }

}

export default resolvers;