import gql from "graphql-tag";

const schemas = gql`
scalar Date

type User {
    id: ID!
    username: String!
    email: String!
    password: String!
    created_at: Date!
    updated_at: Date!
}


type Query {
    _empty: String
}

type AuthPayload {
    token: String!
    user: User!
}

type Mutation {
    signUp(username: String!, email: String!, password: String!): User!
    login(email: String!, password: String!): AuthPayload!
}

`

export default schemas;