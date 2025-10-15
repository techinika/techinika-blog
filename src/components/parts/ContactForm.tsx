"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { sendMessage } from "@/supabase/crud/INSERT";

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [output, setOutput] = useState("");
  const [subject, setSubject] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsSubmitting(true);
    setMessage("");

    const res = await sendMessage(message, email, name, subject);

    if (!res?.error) {
      setOutput("Your message was submitted successfully!");
    } else {
      setOutput(
        "Submission failed: Please ensure all required fields are filled."
      );
    }

    setIsSubmitting(false);
  };
  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-2xl border border-gray-100">
      <h2 className="text-3xl font-bold text-primary mb-2">
        Send Us a Message
      </h2>
      <p className="text-gray-600 mb-6">
        Use the form below for suggestions or general inquiries.
      </p>

      {output && (
        <div
          className={`p-3 mb-4 rounded-lg font-medium ${
            message.includes("successfully")
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {output}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="mb-4">
            <label
              htmlFor={name}
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Full Name
            </label>
            <input
              id={name}
              name={name}
              placeholder={"Jane Doe"}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition duration-150"
            />
          </div>

          <div className="mb-4">
            <label
              htmlFor={name}
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email Address
            </label>
            <input
              id={email}
              name={email}
              required={true}
              placeholder={"you@example.com"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition duration-150"
            />
          </div>
        </div>

        <div className="mb-4">
          <label
            htmlFor={name}
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Subject
          </label>
          <input
            id={subject}
            name={subject}
            placeholder={"A new idea to try..."}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition duration-150"
          />
        </div>

        <div className="mb-6">
          <label
            htmlFor="message"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Your Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            required
            placeholder="Tell us what you're thinking!"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition duration-150 resize-none"
          ></textarea>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full text-white py-3 rounded-xl font-bold text-lg transition-colors duration-300 transform hover:scale-[1.01] shadow-lg shadow-blue-500/50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isSubmitting ? "Sending..." : "Submit Inquiry"}
        </Button>
      </form>
    </div>
  );
};

export default ContactForm;
