import User from "../models/user.js";
import Employee from "../models/employee.js";
import { GraphQLError } from "graphql";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const resolvers = {

    Query: {
        getEmployees: async () => {
            return await Employee.find();
        },
        getEmployee: async (_, { id }) => {
            return await Employee.findById(id);
        },
        searchEmployees: async (_, { department, designation }) => {
            const filter = {};
            if (department) filter.department = department;
            if (designation) filter.designation = designation;
            return await Employee.find(filter);
        }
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
        },

        login: async (_, { email, password }) => {
            const user = await User.findOne({ email });
            if (!user) {
                throw new GraphQLError('Invalid email or password', {
                    extensions: { code: 'BAD_USER_INPUT' }
                });
            }

            const valid = await bcrypt.compare(password, user.password);
            if (!valid) {
                throw new GraphQLError('Invalid email or password', {
                    extensions: { code: 'BAD_USER_INPUT' }
                });
            }

            const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET ?? "ebaldin", { expiresIn: '7d' });

            return { token, user };
        },

        addEmployee: async (_, args, context) => {
            if (!context.userId) {
                throw new GraphQLError('Unauthorized', {
                    extensions: { code: 'UNAUTHENTICATED' }
                });
            }
            const newEmployee = new Employee(args);
            await newEmployee.save();
            return newEmployee;
        },

        updateEmployee: async (_, { id, ...fields }, context) => {
            if (!context.userId) {
                throw new GraphQLError('Unauthorized', {
                    extensions: { code: 'UNAUTHENTICATED' }
                });
            }
            const updated = await Employee.findByIdAndUpdate(
                id,
                { ...fields, updated_at: new Date() },
                { new: true }
            );
            if (!updated) {
                throw new GraphQLError('Employee not found', {
                    extensions: { code: 'NOT_FOUND' }
                });
            }
            return updated;
        },

        deleteEmployee: async (_, { id }, context) => {
            if (!context.userId) {
                throw new GraphQLError('Unauthorized', {
                    extensions: { code: 'UNAUTHENTICATED' }
                });
            }
            const deleted = await Employee.findByIdAndDelete(id);
            if (!deleted) {
                throw new GraphQLError('Employee not found', {
                    extensions: { code: 'NOT_FOUND' }
                });
            }
            return true;
        }
    }

}

export default resolvers;