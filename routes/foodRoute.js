import express from "express";
import { addFood, listFood, removeFood, updateFood, addReview } from "../controllers/foodController.js";
import adminAuth from "../middleware/adminAuth.js";
import multer from "multer";
import fs from "fs";

const foodRouter = express.Router();


const uploadDir = process.env.VERCEL ? "/tmp" : "uploads";


if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Image Storage Engine Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}${file.originalname}`);
    }
});

const upload = multer({ storage: storage });

// Endpoints
foodRouter.post("/add", adminAuth, upload.single("image"), addFood);
foodRouter.get("/list", listFood);
foodRouter.post("/remove", adminAuth, removeFood);
foodRouter.post("/update", adminAuth, updateFood);
foodRouter.post("/review", addReview);

export default foodRouter;