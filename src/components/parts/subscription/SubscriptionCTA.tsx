"use client";

import React, { useState } from "react";
import { Mail, CheckCircle, AlertTriangle } from "lucide-react";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { addSubscriber } from "@/supabase/crud/INSERT/subscribe";

export function SubscriptionCTA() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "loading") return;

    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const result: any = await addSubscriber(email.trim().toLowerCase());

      if (result.error) {
        setStatus("error");
        setMessage("Something went wrong. Please try again.");
      } else if (result.message) {
        setStatus("success");
        setMessage(result.message);
        setEmail("");
      } else {
        setStatus("success");
        setMessage("Subscribed successfully!");
        setEmail("");
      }
    } catch (err) {
      console.error(err);
      setStatus("error");
      setMessage("Unexpected error. Please try again later.");
    }
  };

  return (
    <div className="bg-gray-50 p-8 rounded-xl my-12 text-center shadow-md max-w-lg mx-auto">
      <div className="flex flex-col items-center gap-4">
        {status === "success" ? (
          <div className="flex flex-col items-center gap-2">
            <CheckCircle className="w-12 h-12 text-green-600" />
            <h3 className="text-2xl font-bold">You're Subscribed!</h3>
            <p className="text-gray-600">{message}</p>
          </div>
        ) : status === "error" ? (
          <div className="flex flex-col items-center gap-2">
            <AlertTriangle className="w-12 h-12 text-red-600" />
            <h3 className="text-2xl font-bold">Oops!</h3>
            <p className="text-gray-600">{message}</p>
          </div>
        ) : (
          <>
            <Mail className="h-10 w-10 text-primary mb-2" />
            <h3 className="text-2xl font-bold mb-2">
              Subscribe to Our Newsletter
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Get the latest tech trends, startup news, and know-how delivered
              straight to your inbox every week.
            </p>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-2 w-full max-w-sm mx-auto"
            >
              <Input
                type="email"
                placeholder="Enter your email"
                className="w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status === "loading"}
              />
              <Button
                type="submit"
                className="w-full sm:w-auto"
                disabled={status === "loading"}
              >
                {status === "loading" ? "Subscribing..." : "Subscribe"}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
