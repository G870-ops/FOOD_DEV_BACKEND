import mongoose from "mongoose"

const foodSchema = new mongoose.Schema({
    name:{type:String,required:true},
    description:  {type:String,required:true},
    price:  {type:Number,required:true},
    image:  {type:String,required:true},
    category:  {type:String,required:true},
    isVeg: {type:Boolean, default:true},
    prepTime: {type:Number, default:25},
    rating: {type:Number, default:4.5},
    spiceLevel: {type:String, default:"Medium"},
    mealType: {type:String, default:"All Day"},
    reviews: {type:Array, default:[]}
})

const foodModel = mongoose.models.food || mongoose.model("food",foodSchema)

export default foodModel;