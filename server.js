import express from 'express'; 
import connectDB from './config/db.js';
import connectCloudinary from './config/cloudinary.js';
import 'dotenv/config';
import userRouter from './routes/userRoutes.js';
import condidateRouter from './routes/condidateRoutes.js';

connectDB();
connectCloudinary();

const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3001;

app.get('/', (req,res)=>{
    res.send('Server is running');
})

app.use('/api/users', userRouter);
app.use('/api/condidates', condidateRouter);

app.listen(PORT, () => {
    console.log(`Listening on port http://localhost:${PORT}`);
})