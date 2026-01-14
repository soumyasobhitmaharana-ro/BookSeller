 import mongoose from "mongoose";

 export const connectDB = async() => {
    await mongoose.connect('mongodb+srv://soumyasobhitmaharana_db_user:RoshanMaharana@cluster0.hhntzyo.mongodb.net/')
    .then(() => console.log('DB CONNECTED'))
 }