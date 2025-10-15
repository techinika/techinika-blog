"use client";

import { Clipboard, Mail, Users, Zap } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { Button } from "../ui/button";

const ContactReasonCard = ({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) => (
  <div className="flex p-4 rounded-xl hover:bg-blue-50 transition-colors duration-300">
    <div className="flex-shrink-0 mr-4 mt-1">
      <Icon className="w-6 h-6 text-blue-600" />
    </div>
    <div>
      <h3 className="text-xl font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  </div>
);

const ContactForm = ({
  onSubmit,
  isSubmitting,
  message,
}: {
  onSubmit: (formData: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => void;
  isSubmitting: boolean;
  message: string;
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  type FormField = keyof typeof formData;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const InputField = ({
    label,
    name,
    type = "text",
    placeholder,
    required = true,
  }: {
    label: string;
    name: FormField;
    type?: string;
    placeholder?: string;
    required?: boolean;
  }) => (
    <div className="mb-4">
      <label
        htmlFor={name}
        className="block text-sm font-medium text-gray-700 mb-1"
      >
        {label}
      </label>
      <input
        type={type}
        id={name}
        name={name}
        required={required}
        placeholder={placeholder}
        value={formData[name]}
        onChange={handleChange}
        className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition duration-150"
      />
    </div>
  );

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-2xl border border-gray-100">
      <h2 className="text-3xl font-bold text-primary mb-2">
        Send Us a Message
      </h2>
      <p className="text-gray-600 mb-6">
        Use the form below for suggestions or general inquiries.
      </p>

      {/* Submission Message */}
      {message && (
        <div
          className={`p-3 mb-4 rounded-lg font-medium ${
            message.includes("successfully")
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Full Name" name="name" placeholder="John Doe" />
          <InputField
            label="Email Address"
            name="email"
            type="email"
            placeholder="you@example.com"
          />
        </div>

        <InputField
          label="Subject"
          name="subject"
          placeholder="Idea for a new tech rating..."
        />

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
            value={formData.message}
            onChange={handleChange}
            className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition duration-150 resize-none"
          ></textarea>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full text-white py-3 rounded-xl font-bold text-lg transition-colors duration-300 transform hover:scale-[1.01] shadow-lg shadow-blue-500/50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isSubmitting ? (
            <div className="flex items-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Sending...
            </div>
          ) : (
            "Submit Inquiry"
          )}
        </Button>
      </form>

      <div className="mt-8 pt-6 border-t border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-4">
          Or Contact Us Directly
        </h3>
        <div className="space-y-4">
          <Link
            href="mailto:editorial@techinika.com"
            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 transition-colors duration-150"
          >
            <Mail className="w-6 h-6 flex-shrink-0" />
            <span className="font-semibold text-lg">
              editorial@techinika.com
            </span>
          </Link>
          <Link
            href="https://wa.me/message/PELOUTVWOQUHH1"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-3 text-green-600 hover:text-green-800 transition-colors duration-150"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 flex-shrink-0"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M12.016 2.016c-5.523 0-10.008 4.484-10.008 10.008 0 1.637.387 3.204 1.127 4.619l-1.31 4.786 4.909-1.282c1.396.786 2.977 1.203 4.982 1.203 5.523 0 10.008-4.484 10.008-10.008S17.539 2.016 12.016 2.016zm3.922 13.906c-.195.492-.859.727-1.477.93-.578.195-1.164.293-1.742.293-.055 0-.113-.004-.168-.004-.75 0-1.727-.246-2.555-1.074-.91-.91-1.785-2.285-1.785-3.328 0-1.043.43-1.613.625-1.81.18-.184.426-.352.547-.469.195-.195.426-.266.672-.266.195 0 .32.055.496.445.195.422.664 1.703.738 1.848.07.133.117.227.023.383-.164.297-.332.61-.43 1.055-.094.434-.14.656-.05 1.074.195.84.992 1.453 1.765 1.453.69 0 1.246-.223 1.625-.43.156-.086.305-.18.426-.266.195-.195.328-.242.504-.047.242.258.789.782 1.137 1.27.352.496.566.973.566 1.449.004.293-.06.496-.254.691z" />
            </svg>
            <span className="font-semibold text-lg">
              WhatsApp: +(250) 791 377 446
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
};

function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const contactReasons = [
    {
      icon: Zap,
      title: "Feedback & Topic Ideas",
      description:
        "Got a brilliant idea for a new technology we can cover, rate, or suggestions on how to improve our platform? We welcome all input!",
    },
    {
      icon: Users,
      title: "Media & Content Partnerships",
      description:
        "We are open to media collaborations, content exchanges, and strategic partnerships. Let's grow together in the tech space.",
    },
    {
      icon: Clipboard,
      title: "Event & Business Coverage",
      description:
        "Need your technology event covered or your business operations featured? Reach out to our editorial team for tailored content solutions.",
    },
  ];

  const handleSubmit = (formData: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    setIsSubmitting(true);
    setMessage("");

    console.log("Contact Form Submitted:", formData);

    setTimeout(() => {
      setIsSubmitting(false);
      if (formData.name && formData.email) {
        setMessage(
          "Your message was submitted successfully! We will get back to you shortly."
        );
      } else {
        setMessage(
          "Submission failed: Please ensure all required fields are filled."
        );
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans antialiased">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-12 py-10 bg-blue-50 rounded-3xl shadow-lg border border-blue-200">
          <h1 className="text-5xl font-extrabold text-blue-600 mb-4 tracking-tight">
            Get in Touch with Techinika
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            We are always excited to connect with our community and potential
            partners. Whether it is a quick question or a major collaboration,
            your message matters.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-1">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-3">
              Why Contact Us?
            </h2>
            <div className="space-y-4">
              {contactReasons.map((reason, index) => (
                <ContactReasonCard key={index} {...reason} />
              ))}
            </div>

            <div className="mt-8 p-6 bg-pink-100 rounded-xl border border-pink-200 shadow-md">
              <h3 className="text-xl font-semibold text-pink-700 mb-2">
                Dedicated Coverage
              </h3>
              <p className="text-gray-700 text-sm">
                If your request relates to{" "}
                <b>
                  in-depth business operations, product launches, or major
                  events
                </b>
                , please use the email or WhatsApp to attach relevant press
                releases or documents.
              </p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <ContactForm
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              message={message}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
