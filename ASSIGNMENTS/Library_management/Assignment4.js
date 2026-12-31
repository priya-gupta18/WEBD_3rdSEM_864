const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const {
    GraphQLSchema,
    GraphQLObjectType,
    GraphQLString,
    GraphQLInt,
    GraphQLList,
    GraphQLEnumType,
    GraphQLInputObjectType,
    GraphQLNonNull
} = require('graphql');

const app = express();

// Sample Train Data
let trains = [
    {
        id: "1",
        trainNumber: "12301",
        name: "Rajdhani Express",
        source: "Delhi",
        destination: "Mumbai",
        availableSeats: 10
    },
    {
        id: "2",
        trainNumber: "12302",
        name: "Shatabdi Express",
        source: "Delhi",
        destination: "Lucknow",
        availableSeats: 5
    }
];

// Sample Passenger Data
let passengers = [
    { id: "1", name: "Priya", age: 20 },
    { id: "2", name: "Rahul", age: 22 }
];

// Booking Data
let bookings = [];

// 1. Seat Class Enum
const SeatClass = new GraphQLEnumType({
    name: 'SeatClass',
    values: {
        SLEEPER: { value: 'SLEEPER' },
        AC_3: { value: 'AC_3' },
        AC_2: { value: 'AC_2' }
    }
});

// 2. Train Type
const TrainType = new GraphQLObjectType({
    name: 'Train',
    fields: {
        id: { type: GraphQLString },
        trainNumber: { type: GraphQLString },
        name: { type: GraphQLString },
        source: { type: GraphQLString },
        destination: { type: GraphQLString },
        availableSeats: { type: GraphQLInt }
    }
});

// 3. Passenger Type
const PassengerType = new GraphQLObjectType({
    name: 'Passenger',
    fields: () => ({
        id: { type: GraphQLString },
        name: { type: GraphQLString },
        age: { type: GraphQLInt },

        bookings: {
            type: new GraphQLList(BookingType),
            resolve: (passenger) =>
                bookings.filter(b => b.passengerId === passenger.id)
        }
    })
});

// 4. Booking Type
const BookingType = new GraphQLObjectType({
    name: 'Booking',
    fields: () => ({
        pnr: { type: GraphQLString },

        train: {
            type: TrainType,
            resolve: (booking) =>
                trains.find(t => t.id === booking.trainId)
        },

        passenger: {
            type: PassengerType,
            resolve: (booking) =>
                passengers.find(p => p.id === booking.passengerId)
        },

        seatClass: { type: SeatClass },
        status: { type: GraphQLString }
    })
});

// 5. Booking Input Type
const BookingInput = new GraphQLInputObjectType({
    name: 'BookingInput',
    fields: {
        trainId: { type: new GraphQLNonNull(GraphQLString) },
        passengerId: { type: new GraphQLNonNull(GraphQLString) },
        seatClass: { type: new GraphQLNonNull(SeatClass) }
    }
});

// 6. Query
const RootQuery = new GraphQLObjectType({
    name: 'Query',
    fields: {

        // Search Trains
        searchTrains: {
            type: new GraphQLList(TrainType),

            args: {
                source: { type: GraphQLString },
                destination: { type: GraphQLString }
            },

            resolve: (_, args) => {
                return trains.filter(t =>
                    t.source.toLowerCase() === args.source.toLowerCase() &&
                    t.destination.toLowerCase() === args.destination.toLowerCase()
                );
            }
        },

        // Search Booking by PNR
        bookingByPNR: {
            type: BookingType,

            args: {
                pnr: { type: new GraphQLNonNull(GraphQLString) }
            },

            resolve: (_, args) =>
                bookings.find(b => b.pnr === args.pnr)
        }
    }
});

// 7. Mutations
const RootMutation = new GraphQLObjectType({
    name: 'Mutation',

    fields: {

        // Book Ticket
        bookTicket: {
            type: BookingType,

            args: {
                input: { type: new GraphQLNonNull(BookingInput) }
            },

            resolve: (_, { input }) => {

                const train = trains.find(
                    t => t.id === input.trainId
                );

                const passenger = passengers.find(
                    p => p.id === input.passengerId
                );

                if (!train) {
                    throw new Error("Train not found");
                }

                if (!passenger) {
                    throw new Error("Passenger not found");
                }

                if (train.availableSeats <= 0) {
                    throw new Error("No seats available");
                }

                train.availableSeats--;

                const booking = {
                    pnr: "PNR" + Date.now(),
                    trainId: input.trainId,
                    passengerId: input.passengerId,
                    seatClass: input.seatClass,
                    status: "CONFIRMED"
                };

                bookings.push(booking);

                return booking;
            }
        },

        // Cancel Ticket
        cancelTicket: {
            type: BookingType,

            args: {
                pnr: { type: new GraphQLNonNull(GraphQLString) }
            },

            resolve: (_, { pnr }) => {

                const booking = bookings.find(
                    b => b.pnr === pnr
                );

                if (!booking) {
                    throw new Error("Booking not found");
                }

                if (booking.status === "CANCELLED") {
                    throw new Error("Ticket already cancelled");
                }

                const train = trains.find(
                    t => t.id === booking.trainId
                );

                train.availableSeats++;

                booking.status = "CANCELLED";

                return booking;
            }
        }
    }
});

// 8. GraphQL Schema
const schema = new GraphQLSchema({
    query: RootQuery,
    mutation: RootMutation
});

// 9. GraphQL Server
app.use('/graphql', graphqlHTTP({
    schema: schema,
    graphiql: true
}));

// Start Server
app.listen(3008, () => {
    console.log("Server running at http://localhost:3008/graphql");
});