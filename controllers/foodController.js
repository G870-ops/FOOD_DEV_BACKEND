import foodModel from "../models/foodModel.js";
import fs from 'fs';

// Add Food Item
const addFood = async (req, res) => {
    let image_filename = `${req.file.filename}`;

    const food = new foodModel({
        name: req.body.name,
        description: req.body.description,
        price: req.body.price,
        category: req.body.category,
        image: image_filename,
        isVeg: req.body.isVeg !== undefined ? req.body.isVeg === "true" || req.body.isVeg === true : true,
        prepTime: req.body.prepTime ? Number(req.body.prepTime) : 25,
        spiceLevel: req.body.spiceLevel || "Medium",
        mealType: req.body.mealType || "All Day"
    });

    try {
        await food.save();
        res.json({ success: true, message: "Food Added Successfully" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error adding food" });
    }
};

// All Food List
const listFood = async (req, res) => {
    try {
        const foods = await foodModel.find({});
        res.json({ success: true, data: foods });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error fetching food list" });
    }
};

// Remove Food Item
const removeFood = async (req, res) => {
    try {
        const food = await foodModel.findById(req.body.id);

        // 👈 Check if food item exists in database
        if (!food) {
            return res.json({ success: false, message: "Food item not found" });
        }

        // 👈 Fixed typo (fs.unlink) and used backticks ``
        fs.unlink(`uploads/${food.image}`, (err) => {
            if (err) console.log("File deletion error:", err);
        });

        await foodModel.findByIdAndDelete(req.body.id);
        res.json({ success: true, message: "Food Removed Successfully" });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error removing food" });
    }
};

// Update Food Item
const updateFood = async (req, res) => {
    try {
        const { id, name, description, price, category, isVeg, prepTime, spiceLevel, mealType } = req.body;
        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (price !== undefined) updateData.price = Number(price);
        if (category !== undefined) updateData.category = category;
        if (isVeg !== undefined) updateData.isVeg = isVeg === true || isVeg === "true";
        if (prepTime !== undefined) updateData.prepTime = Number(prepTime);
        if (spiceLevel !== undefined) updateData.spiceLevel = spiceLevel;
        if (mealType !== undefined) updateData.mealType = mealType;

        const updated = await foodModel.findByIdAndUpdate(id, updateData, { new: true });
        if (!updated) {
            return res.json({ success: false, message: "Food item not found" });
        }
        res.json({ success: true, message: "Food Updated Successfully", data: updated });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error updating food" });
    }
};

// Add Review to Food Item
const addReview = async (req, res) => {
    try {
        const { foodId, userName, rating, comment } = req.body;
        const food = await foodModel.findById(foodId);
        if (!food) {
            return res.json({ success: false, message: "Food item not found" });
        }
        const newReview = {
            userName: userName || "Food Lover",
            rating: Number(rating) || 5,
            comment: comment || "",
            date: new Date().toISOString()
        };
        const updatedReviews = [...(food.reviews || []), newReview];
        const avgRating = Number(
            (updatedReviews.reduce((sum, r) => sum + Number(r.rating), 0) / updatedReviews.length).toFixed(1)
        );
        food.reviews = updatedReviews;
        food.rating = avgRating;
        await food.save();
        res.json({ success: true, message: "Review added!", data: food });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error adding review" });
    }
};

export { addFood, listFood, removeFood, updateFood, addReview };