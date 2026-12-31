const express = require('express');
const { graphqlHTTP } = require('express-graphql');

const {
    GraphQLSchema,
    GraphQLObjectType,
    GraphQLString,
    GraphQLInt
} = require('graphql');

const app = express();

// Student Type
const StudentType = new GraphQLObjectType({
    name: 'Student',
    fields: {
        id: { type: GraphQLInt },
        name: { type: GraphQLString },
        course: { type: GraphQLString }
    }
});

// Student Data
const student = {
    id: 1,
    name: "Priya",
    course: "B.Tech CSE"
};

// Query
const RootQuery = new GraphQLObjectType({
    name: 'Query',
    fields: {
        student: {
            type: StudentType,
            resolve: () => student
        }
    }
});

// Schema
const schema = new GraphQLSchema({
    query: RootQuery
});

// GraphQL Server
app.use('/graphql', graphqlHTTP({
    schema: schema,
    graphiql: true
}));

app.listen(3000, () => {
    console.log("Server running on port 3000");
});