import express from 'express'; 
import {protect} from '../middleware/auth.js'

import {registerUser,loginUser,getMe} from '../controller/userController.js'
const userRouter = express.Router();
userRouter.post('/auth/register',registerUser)
userRouter.post('/auth/login',loginUser)

userRouter.get('/auth/me',protect,getMe)
export default userRouter