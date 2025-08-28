import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { apiRequest } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { CreditCard, DollarSign, Smartphone, Bitcoin, Shield } from "lucide-react";

// Use the Stripe public key directly for now
const STRIPE_PUBLIC_KEY = "pk_test_51S0zrhL52Wv6F1ER4jXQeoZP4imZHZ4KCeBxFKbBYhHOzQSzjqWhhdrPx7qlvmu1orFunqVKxSn1vWBS6Q4hS4mF00z4ZdEAmw";

const stripePromise = loadStripe(STRIPE_PUBLIC_KEY);

function StripeCheckoutForm({ amount, onSuccess, onCancel }: { 
  amount: number; 
  onSuccess: () => void; 
  onCancel: () => void; 
}) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin,
      },
      redirect: 'if_required',
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Payment Successful",
        description: "Thank you for your support! 🎉",
      });
      onSuccess();
    }

    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <div className="flex gap-3">
        <Button 
          type="button" 
          variant="outline" 
          onClick={onCancel}
          className="flex-1"
          data-testid="button-cancel-payment"
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={!stripe || isProcessing}
          className="flex-1 bg-primary hover:bg-secondary"
          data-testid="button-submit-payment"
        >
          {isProcessing ? "Processing..." : `Pay $${amount.toFixed(2)}`}
        </Button>
      </div>
    </form>
  );
}

export default function PaymentPage() {
  const [amount, setAmount] = useState<string>("1.00");
  const [showStripeModal, setShowStripeModal] = useState(false);

  const [clientSecret, setClientSecret] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const numericAmount = parseFloat(amount) || 0;
  const isValidAmount = numericAmount >= 0.01;

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAmount(value);
  };

  const handleAmountBlur = () => {
    const value = parseFloat(amount);
    if (!isNaN(value) && value >= 0.01) {
      setAmount(value.toFixed(2));
    }
  };

  const handleCreditCardPayment = async () => {
    if (!isValidAmount) {
      toast({
        title: "Invalid Amount",
        description: "Please enter an amount of at least $0.01",
        variant: "destructive",
      });
      return;
    }



    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/create-payment-intent", { 
        amount: numericAmount 
      });
      const data = await response.json();
      setClientSecret(data.clientSecret);
      setShowStripeModal(true);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to initialize payment",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  };



  const handleCashAppPayment = () => {
    if (!isValidAmount) {
      toast({
        title: "Invalid Amount",
        description: "Please enter an amount of at least $0.01",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "CashApp Payment",
      description: `Please send $${numericAmount.toFixed(2)} to $Shinypinkstraw on CashApp`,
    });
  };

  const handleCryptoPayment = () => {
    if (!isValidAmount) {
      toast({
        title: "Invalid Amount",
        description: "Please enter an amount of at least $0.01",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Crypto Payment",
      description: `Send $${numericAmount.toFixed(2)} worth of crypto to:\nEthereum: 0x5e8b6eAaA47Ba85749595f964ba992bC7Aa36d50`,
    });
  };

  const handlePaymentSuccess = () => {
    setShowStripeModal(false);
    setAmount("1.00");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl mx-auto">
        {/* Header Message */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-primary mb-4 leading-tight">
            Scamming is too competitive now n days, send a dollar to help a man out{" "}
            <span className="text-4xl">✌️</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Choose your preferred payment method below
          </p>
        </div>

        {/* Payment Options Card */}
        <Card className="payment-card rounded-xl p-8 shadow-2xl">
          {/* Amount Input Section */}
          <div className="mb-8">
            <Label htmlFor="amount" className="block text-lg font-semibold text-foreground mb-3">
              Enter Amount
            </Label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 text-primary h-6 w-6" />
              <Input
                type="number"
                id="amount"
                value={amount}
                onChange={handleAmountChange}
                onBlur={handleAmountBlur}
                placeholder="1.00"
                min="0.01"
                step="0.01"
                className="amount-input pl-12 pr-4 py-4 text-lg font-medium outline-none"
                data-testid="input-amount"
              />
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Minimum: $0.01 • No maximum limit
            </p>
          </div>

          {/* Payment Methods Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Credit/Debit Card Option */}
            <Button
              onClick={handleCreditCardPayment}
              disabled={!isValidAmount || isLoading}
              className="payment-button text-primary-foreground py-6 px-6 h-auto font-semibold text-lg flex items-center justify-center space-x-3 disabled:opacity-60"
              data-testid="button-credit-card"
            >
              <CreditCard className="h-6 w-6" />
              <span>Credit/Debit Card</span>
            </Button>



            {/* CashApp Option */}
            <Button
              onClick={handleCashAppPayment}
              disabled={!isValidAmount}
              className="payment-button text-primary-foreground py-6 px-6 h-auto font-semibold text-lg flex items-center justify-center space-x-3 disabled:opacity-60"
              data-testid="button-cashapp"
            >
              <Smartphone className="h-6 w-6" />
              <span>CashApp</span>
            </Button>

            {/* Crypto Option */}
            <Button
              onClick={handleCryptoPayment}
              disabled={!isValidAmount}
              className="payment-button text-primary-foreground py-6 px-6 h-auto font-semibold text-lg flex items-center justify-center space-x-3 disabled:opacity-60"
              data-testid="button-crypto"
            >
              <Bitcoin className="h-6 w-6" />
              <span>Cryptocurrency</span>
            </Button>
          </div>

          {/* Security Notice */}
          <div className="mt-8 p-4 bg-accent rounded-lg border border-border">
            <div className="flex items-start space-x-3">
              <Shield className="text-primary h-6 w-6 mt-1" />
              <div>
                <h3 className="font-semibold text-accent-foreground mb-1">
                  Secure Payments
                </h3>
                <p className="text-sm text-muted-foreground">
                  All payments are processed securely through encrypted connections. 
                  Your financial information is never stored on our servers.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-muted-foreground">
          <p className="text-sm">
            By proceeding, you agree to our terms of service and privacy policy.
          </p>
        </div>

        {/* Stripe Payment Modal */}
        <Dialog open={showStripeModal} onOpenChange={setShowStripeModal}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Complete Payment</DialogTitle>
            </DialogHeader>
            {clientSecret && (
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <StripeCheckoutForm 
                  amount={numericAmount}
                  onSuccess={handlePaymentSuccess}
                  onCancel={() => setShowStripeModal(false)}
                />
              </Elements>
            )}
          </DialogContent>
        </Dialog>


      </div>
    </div>
  );
}
