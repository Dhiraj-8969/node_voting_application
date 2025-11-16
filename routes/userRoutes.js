import express from 'express';
import jwtAuthMiddleware from '../middlewares/authUser.js';
import { checkResult, getUserProfile, loginUser, signupUser, updateUserPassword, updateUserProfile, userAccessVoted, userCanVote } from '../controllers/userControllers.js';
import upload from "../middlewares/multer.js";

const userRouter = express.Router();

userRouter.post('/signup', signupUser);
userRouter.post('/login', loginUser);
userRouter.get('/profile', jwtAuthMiddleware, getUserProfile);
userRouter.put('/chagepassword', jwtAuthMiddleware, updateUserPassword)
userRouter.put('/updateProfile', upload.single('image'), jwtAuthMiddleware, updateUserProfile)
userRouter.put('/vote/:condidateID', jwtAuthMiddleware, userCanVote);
userRouter.get('/results', checkResult);
userRouter.put('/accessVoted', jwtAuthMiddleware, userAccessVoted);

export default userRouter;