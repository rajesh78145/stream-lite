import razorpay from "../config/razorpay.js";
import { supabaseAdmin } from "../config/supabase.js";
import { sendPlanUpgradeEmail } from "../services/emailService.js";

import crypto from "crypto";

const PLAN_PRICES = {
  Bronze: 99,
  Silver: 199,
  Gold: 399,
};
const PLAN_IDS = {
  Bronze: 2,
  Silver: 3,
  Gold: 4,
};
export const createOrder = async (req, res) => {
  try {
    const { plan } = req.body;

    if (!plan || !PLAN_PRICES[plan]) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan.",
      });
    }

    const amount = PLAN_PRICES[plan] * 100;

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `streamlite_${Date.now()}`,
      notes: {
        userId: req.user.id,
        plan,
      },
    });

    return res.status(200).json({
      success: true,
      order,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create Razorpay order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order.",
    });
  }
};
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification data is incomplete.",
      });
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature.",
      });
    }

    const order = await razorpay.orders.fetch(razorpay_order_id);

    const planName = order.notes?.plan;
    const planId = PLAN_IDS[planName];
    const expectedPrice = PLAN_PRICES[planName];

    if (!planId || !expectedPrice) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan associated with payment.",
      });
    }

    const expectedAmount = expectedPrice * 100;

    if (Number(order.amount) !== expectedAmount) {
      return res.status(400).json({
        success: false,
        message: "Payment amount does not match the selected plan.",
      });
    }

    // Prevent duplicate transaction records.
    const { data: existingTransaction, error: existingTransactionError } =
      await supabaseAdmin
        .from("payment_transactions")
        .select("id")
        .eq("razorpay_payment_id", razorpay_payment_id)
        .maybeSingle();

    if (existingTransactionError) {
      throw existingTransactionError;
    }

    if (existingTransaction) {
      return res.status(200).json({
        success: true,
        message: "Payment already verified.",
        plan: planName,
        planId,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
      });
    }

    const { error: transactionError } = await supabaseAdmin
      .from("payment_transactions")
      .insert({
        user_id: req.user.id,
        plan_id: planId,
        razorpay_order_id,
        razorpay_payment_id,
        amount: expectedPrice,
        currency: order.currency || "INR",
        status: "paid",
      });

    if (transactionError) {
      throw transactionError;
    }

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update({
        plan_id: planId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", req.user.id);

    if (profileError) {
      throw profileError;
    }

    const { data: profile, error: emailProfileError } = await supabaseAdmin
      .from("profiles")
      .select("email")
      .eq("id", req.user.id)
      .single();

    if (emailProfileError) {
      console.error("Unable to fetch profile email:", emailProfileError);
    } else {
      try {
        await sendPlanUpgradeEmail({
          email: profile.email,
          planName,
          amount: expectedPrice,
          paymentId: razorpay_payment_id,
          orderId: razorpay_order_id,
        });
      } catch (emailError) {
        console.error("Plan upgrade email failed:", emailError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified and plan activated successfully.",
      plan: planName,
      planId,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    });
  } catch (error) {
    console.error("Verify Razorpay payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment.",
    });
  }
};
