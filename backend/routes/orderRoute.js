const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const razorpayInstance = require('../middleware/razorpay');
const dotenv = require("dotenv");

dotenv.config()
// Endpoint to create an order
router.post('/create-order', async (req, res) => {
    const { amount, currency } = req.body;

    try {
        const options = {
            amount: amount * 100, // Convert amount to smallest currency unit
            currency: currency || 'INR',
        };

        const order = await razorpayInstance.orders.create(options);
        res.status(200).json(order);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error creating RazorPay order');
    }
});


router.post("/verify-payment", async (req, res) => {

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
   
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = await crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest("hex");
    if (expectedSignature === razorpay_signature) {

        res.json({
            success: true,
            message: "Payment verified successfully"
        });

    } else {

        res.status(400).json({
            success: false,
            message: "Payment verification failed"
        });

    }

});

module.exports = router;