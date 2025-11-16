import express from 'express';
import { deleteCondidate, getAllCondidates, registerCondidate, updataCondidate } from '../controllers/condidateControllers.js';
import upload from '../middlewares/multer.js';
import jwtAuthMiddleware from '../middlewares/authUser.js';

const condidateRouter = express.Router();

condidateRouter.post('/register', upload.single('image'), jwtAuthMiddleware, registerCondidate)
condidateRouter.get('/', jwtAuthMiddleware, getAllCondidates);
condidateRouter.put('/:condidateID',upload.single('image'), jwtAuthMiddleware, updataCondidate)
condidateRouter.delete('/:condidateID', jwtAuthMiddleware, deleteCondidate);


export default condidateRouter;