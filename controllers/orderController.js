import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from "stripe";

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

// Place user order for frontend
const placeOrder = async (req, res) => {
    const frontend_url = req.headers.origin || process.env.FRONTEND_URL || "http://localhost:5174";
    let newOrder = null;
    try {
        if (!stripe) {
            return res.json({
                success: false,
                message: "Online Stripe payment is not configured on the server. Please use Cash on Delivery (COD)."
            });
        }

        const finalAmount = Number(req.body.amount);
        if (!finalAmount || finalAmount <= 0) {
            return res.json({ success: false, message: "Invalid order amount" });
        }

        newOrder = new orderModel({
            userId: req.body.userId,
            items: req.body.items,
            amount: finalAmount,
            address: req.body.address,
            paymentMethod: "Stripe",
            promoCode: req.body.promoCode || "",
            discount: Number(req.body.discount || 0),
            deliveryTip: Number(req.body.deliveryTip || 0),
            deliverySlot: req.body.deliverySlot || "Instant (10-25 mins)",
            deliveryInstructions: req.body.deliveryInstructions || {}
        });
        await newOrder.save();

        const itemNames = (req.body.items || []).map((i) => `${i.name} x${i.quantity}`).join(", ").slice(0, 200);
        const unitAmountInrPaise = Math.max(5000, Math.round(finalAmount * 100 * 95.08));

        const session = await stripe.checkout.sessions.create({
            line_items: [
                {
                    price_data: {
                        currency: "inr",
                        product_data: {
                            name: itemNames || "Food Delivery Order"
                        },
                        unit_amount: unitAmountInrPaise
                    },
                    quantity: 1
                }
            ],
            mode: 'payment',
            submit_type: 'pay',
            success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`,
        });

        await userModel.findByIdAndUpdate(req.body.userId, { cartData: {} });
        res.json({ success: true, session_url: session.url });

    } catch (error) {
        console.log("Stripe placeOrder error:", error);
        if (newOrder && newOrder._id) {
            await orderModel.findByIdAndDelete(newOrder._id).catch(() => {});
        }
        res.json({ success: false, message: error.message || "Error processing Stripe payment" });
    }
};

// Place Cash on Delivery (COD) order
const placeOrderCod = async (req, res) => {
    try {
        const finalAmount = Number(req.body.amount);
        if (!finalAmount || finalAmount <= 0) {
            return res.json({ success: false, message: "Invalid order amount" });
        }

        const newOrder = new orderModel({
            userId: req.body.userId,
            items: req.body.items,
            amount: finalAmount,
            address: req.body.address,
            payment: false,
            paymentMethod: "COD",
            promoCode: req.body.promoCode || "",
            discount: Number(req.body.discount || 0),
            deliveryTip: Number(req.body.deliveryTip || 0),
            deliverySlot: req.body.deliverySlot || "Instant (10-25 mins)",
            deliveryInstructions: req.body.deliveryInstructions || {}
        });
        await newOrder.save();
        await userModel.findByIdAndUpdate(req.body.userId, { cartData: {} });
        res.json({ success: true, message: "Order Placed via Cash on Delivery!", orderId: newOrder._id });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error placing COD order" });
    }
};
const verifyOrder = async (req,res) => {
    const {orderId,success} = req.body;
    try {
        if (success=="true"){
            await orderModel.findByIdAndUpdate(orderId,{payment:true});
            res.json({success:true,message:"Paid"})
        }
        else{
            await orderModel.findByIdAndDelete(orderId);
            res.json({success:false,message:"Not Paid"})
        }
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }

}

// user order for frontend
const userOrders=async(req,res)=>{
   try {
     const orders=await orderModel.find({userId:req.body.userId});
     res.json({success:true,data:orders})
   } catch (error) {
    console.log(error);
    res.json({success:false,message:"Error"})
    
   } 
}

// Listing orders for  admin panel
const listOrders = async (req,res) => {
    try {
        const orders = await orderModel.find({});
        res.json({success:true,data:orders})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Errors"})
    }

}

// api for updating order status
const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;

        if (!orderId || !status) {
            return res.json({ success: false, message: "orderId and status are required" });
        }

        const updatedOrder = await orderModel.findByIdAndUpdate(orderId, { status });

        if (!updatedOrder) {
            return res.json({ success: false, message: "Order not found in database" });
        }

        res.json({ success: true, message: "Status Updated" });
    } catch (error) {
        console.log("Error in updateStatus:", error);
        res.json({ success: false, message: error.message }); 
    }
};

export { placeOrder, placeOrderCod, verifyOrder, userOrders, listOrders, updateStatus };