import React, { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { addSubscriber } from "@/supabase/crud/INSERT";
import { useTranslations } from "next-intl";

export function SubscriptionCTA() {
  const t = useTranslations("Navigation");

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "loading") return;

    setStatus("loading");
    setMessage("");

    if (!email) {
      setStatus("error");
      setMessage(t("Please enter a valid email address."));
      return;
    }

    const { error } = await addSubscriber(email);

    if (error) {
      if ((error as { code?: string })?.code === "23505") {
        setMessage(t("You are already subscribed!"));
      } else {
        setMessage("An error occurred. Please try again.");
      }
      setStatus("error");
    } else {
      setMessage(t("Thank you for subscribing!"));
      setStatus("success");
      setEmail("");
    }
  };

  return (
    <div className="bg-gray-100 p-8 rounded-lg my-12 text-center shadow-md">
      <Mail className="h-10 w-10 mx-auto text-primary mb-4" />
      <h3 className="text-2xl font-bold mb-2">
        {t("Subscribe to Our Newsletter")}
      </h3>
      <p className="text-gray-600 mb-6 max-w-md mx-auto">
        {t(
          "Get the latest tech trends, startup news, and know-how delivered straight to your inbox every week."
        )}
      </p>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-2 max-w-sm mx-auto"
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
          {status === "loading" ? t("Subscribing...") : t("Subscribe")}
        </Button>
      </form>
      {message && (
        <div
          className={`mt-4 text-sm font-semibold
            ${status === "success" ? "text-green-600" : "text-red-600"}`}
        >
          {message}
        </div>
      )}
    </div>
  );
}
