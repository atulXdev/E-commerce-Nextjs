import mongoose  from "mongoose";

const MONGO_URI = process.env.MONGODB_URI;

if(!MONGO_URI){
    throw new Error("Please define MONGODB_URI in .env.local")
}

interface MongooseCache{
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
}

declare global {
    var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
    conn: null,
    promise: null
}

global.mongooseCache = cached;


async function connectDB() : Promise<typeof mongoose> {
    if(cached.conn){
        return cached.conn;
    }

    if(!cached.promise){
        cached.promise = mongoose.connect(MONGO_URI!);
    }

    try{
        cached.conn = await cached.promise;
        return cached.conn;
    }
    catch(error){
        cached.promise = null;
        throw error;
    }
}


export default connectDB;