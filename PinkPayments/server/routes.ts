import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";

// Initialize Stripe with the provided secret key
const STRIPE_SECRET_KEY = "sk_test_51S0zrhL52Wv6F1ERUWLxeyDnN1jRF7zZwsaJe3x8beEhVzOqFKuYq4lkVVGrOioVAI6zXYaPDWqGJ7NUwIBH6YCw001FKSglhD";

const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Stripe payment route for one-time payments
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount } = req.body;
      
      if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) < 0.01) {
        return res.status(400).json({ 
          message: "Invalid amount. Amount must be at least $0.01" 
        });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(amount) * 100), // Convert to cents
        currency: "usd",
        metadata: {
          type: "donation",
        },
      });
      
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res
        .status(500)
        .json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Health check endpoint
  app.get("/api/health", async (req, res) => {
    res.json({ 
      status: "ok",
      stripe: true
    });
  });

  const httpServer = createServer(app);

  return httpServer;
}
