import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Place user order for frontend
const placeOrder = async (req, res) => {
    const frontend_url = req.headers.origin || process.env.FRONTEND_URL || "http://localhost:5174";
    try {
        const newOrder = new orderModel({
            userId: req.body.userId,
            items: req.body.items,
            amount: req.body.amount,
            address: req.body.address,
            paymentMethod: "Stripe",
            promoCode: req.body.promoCode || "",
            discount: Number(req.body.discount || 0)
        });
        await newOrder.save();
        await userModel.findByIdAndUpdate(req.body.userId, { cartData: {} });

        const discountRatio = req.body.discount ? Math.max(0.1, (req.body.amount - 2) / Math.max(1, req.body.amount - 2 + Number(req.body.discount))) : 1;

        const line_items = req.body.items.map((item) => ({
            price_data: {
                currency: "inr",
                product_data: {
                    name: item.name
                },
                unit_amount: Math.round(item.price * discountRatio * 100 * 95.08)
            },
            quantity: item.quantity
        }));

        const deliveryFee = req.body.promoCode === "FREEDEL" ? 0 : 2;
        if (deliveryFee > 0) {
            line_items.push({
                price_data: {
                    currency: "inr",
                    product_data: {
                        name: "Delivery Charges"
                    },
                    unit_amount: Math.round(deliveryFee * 100 * 95.08)
                },
                quantity: 1
            });
        }

       const session = await stripe.checkout.sessions.create({
    line_items: line_items,
    mode: 'payment',
    submit_type: 'pay', 
    success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
    cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`,
    
});

        res.json({ success: true, session_url: session.url });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error processing order" });
    }
};

// Place Cash on Delivery (COD) order
const placeOrderCod = async (req, res) => {
    try {
        const newOrder = new orderModel({
            userId: req.body.userId,
            items: req.body.items,
            amount: req.body.amount,
            address: req.body.address,
            payment: false,
            paymentMethod: "COD",
            promoCode: req.body.promoCode || "",
            discount: Number(req.body.discount || 0)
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
            await orderModel.findByIdAndUpdate(orderId);
            res.json({success:true,message:"Not Paid"})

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