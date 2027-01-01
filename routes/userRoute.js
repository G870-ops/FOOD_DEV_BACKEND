import express from "express"
import {loginUser, demoLoginUser, adminLogin, registerUser, getUserProfile, toggleFavorite} from "../controllers/userController.js"
import authMiddleware from "../middleware/auth.js"

const userRouter = express.Router()

userRouter.post("/register",registerUser)
userRouter.post("/login",loginUser)
userRouter.post("/demo-login", demoLoginUser)
userRouter.post("/admin-login", adminLogin)
userRouter.post("/profile", authMiddleware, getUserProfile)
userRouter.post("/favorite", authMiddleware, toggleFavorite)

export default userRouter;