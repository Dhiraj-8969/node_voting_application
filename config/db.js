import mongoose from "mongoose";

const connectDB = () => {
      mongoose.connect(process.env.mongoURL, {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });
      
      const db = mongoose.connection;
      
      db.on('error', ()=> {
        console.log(console, 'MongoDB connection error.')
      });
      
      db.on('connected', () => {
        console.log('MongoDB Connected successfully.');
      });

      db.on('disconnected', () => {
        console.log('MongoDB disconnected.');
      });
 }

 export default connectDB;