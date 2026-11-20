"use client";

import { useState } from "react";
import { sendMessage } from "@/supabase/crud/INSERT/contact";
import { Button } from "../ui/button";
import { CheckCircle2, AlertCircle } from "lucide-react";

const ContactForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [output, setOutput] = useState("");
  const [subject, setSubject] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("idle");
    setOutput("");
    setIsSubmitting(true);

    try {
      const res = await sendMessage(message, email, name, subject);

      if (!res?.error) {
        setStatus("success");
        setOutput("Your message was submitted successfully! We'll get back to you soon.");
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
      } else {
        setStatus("error");
        setOutput(
          "Submission failed: Please ensure all required fields are filled accurately.",
        );
      }
    } catch {
      setStatus("error");
      setOutput("Something went wrong. Please try again in a moment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-xs border border-slate-200/80">
      <h2 className="text-2xl font-extrabold text-slate-950 mb-1.5 tracking-tight">
        Send Us a Message
      </h2>
      <p className="text-sm text-slate-600 mb-6">
        Use the form below for general inquiries, topic pitches, or feedback.
      </p>

      {status !== "idle" && output && (
        <div
          role="status"
          className={`p-4 mb-5 rounded-xl text-sm font-medium flex items-start gap-2.5 border ${
            status === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {status === "success" ? (
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          )}
          <span>{output}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="block w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="block text-sm font-semibold text-slate-700 mb-1.5"
          >
            Subject
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            placeholder="Story idea, partnership inquiry, or feedback..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="block w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
          />
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-sm font-semibold text-slate-700 mb-1.5"
          >
            Your Message <span className="text-red-500">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            placeholder="Tell us how we can help or collaborate..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="block w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition resize-none"
          />
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 rounded-xl font-semibold text-sm bg-primary hover:bg-blue-700 text-white disabled:opacity-50"
        >
          {isSubmitting ? "Sending Message..." : "Submit Inquiry"}
        </Button>
      </form>
    </div>
  );
};

export default ContactForm;
