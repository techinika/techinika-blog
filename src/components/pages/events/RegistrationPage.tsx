"use client";

import React, { useState, useEffect } from "react";
import {
  ChevronRight,
  ChevronLeft,
  Ticket,
  User,
  CheckCircle2,
  QrCode,
  Calendar,
  MapPin,
  Info,
  Clock,
  ShieldCheck,
  Zap,
} from "lucide-react";
import {
  getEventBySlug,
  getEventFormFields,
  getEventMetaDetails,
  getEventTickets,
} from "@/supabase/crud/GET/event";
import Loading from "@/app/loading";
import { EventInterface } from "@/types/event";
import NotFoundPage from "@/app/not-found";
import { formatTime } from "@/lib/utils";
import {
  createEventRegistration,
  createEventInvoice,
} from "@/supabase/crud/INSERT/event";
import { getCurrentUserId } from "@/supabase/crud/GET/user";
import supabase from "@/supabase/supabase";
import Link from "next/link";

const DEFAULT_FORM_FIELDS = [
  {
    id: "full_name",
    label: "Full Name",
    field_type: "text",
    is_required: true,
    is_system: true,
  },
  {
    id: "email",
    label: "Email Address",
    field_type: "email",
    is_required: true,
    is_system: true,
  },
];

export default function EventRegistration({
  eventSlug,
}: {
  eventSlug: string;
}) {
  const [step, setStep] = useState(1);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [formAnswers, setFormAnswers] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationResult, setRegistrationResult] = useState<any | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState<EventInterface | null>(null);
  const [eventDetails, setEventDetails] = useState<any>(null);
  const [eventTickets, setEventTickets] = useState<any[]>([]);
  const [formFields, setFormFields] = useState<any[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const data = await getEventBySlug(eventSlug);
        const details = await getEventMetaDetails(data?.id);
        const tickets = await getEventTickets(data?.id);
        const fields = await getEventFormFields(data?.id);

        setEvent(data ?? null);
        setEventDetails(details ?? null);
        setEventTickets(tickets);
        setFormFields(fields);

        // Check if user is already logged in and registered
        const { data: { user } } = await supabase.auth.getUser();
        if (user && data?.id) {
          const { data: existingRegs } = await supabase
            .from("event_registrations")
            .select("id, status")
            .eq("event_id", data.id)
            .eq("user_id", user.id)
            .limit(1);

          if (existingRegs && existingRegs.length > 0) {
            setSubmitError(`You are already registered for this event. Please check your email for details.`);
            setRegistrationResult(existingRegs[0]);
            setStep(4);
          }
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [eventSlug]);

  const mergedFormFields = React.useMemo(() => {
    return [...DEFAULT_FORM_FIELDS, ...(formFields ?? [])];
  }, [formFields]);

  const hasPaidTickets = React.useMemo(() => {
    return eventTickets.some((t) => t.price > 0);
  }, [eventTickets]);

  const isFree = React.useMemo(() => {
    if (eventTickets.length > 0) {
      return !hasPaidTickets;
    }
    return eventDetails?.is_free ?? true;
  }, [eventTickets, eventDetails, hasPaidTickets]);

  const requiresApproval = eventDetails?.requires_approval ?? false;

  useEffect(() => {
    const initialValues: Record<string, any> = {};

    mergedFormFields.forEach((field) => {
      initialValues[field.id] = "";
    });

    setFormAnswers(initialValues);
  }, [mergedFormFields]);

  const handleFieldChange = (fieldId: string, value: any) => {
    setFormAnswers((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  };

  const handleNext = () => {
    if (step === 2) {
      const { valid, errors } = validateRequiredFields(formFields, formAnswers);

      if (!valid) {
        setFormErrors(errors);
        return;
      }

      setFormErrors({});
    }
    setStep((s) => s + 1);
  };
  const handleBack = () => setStep((s) => s - 1);

  async function handleSubmit() {
    try {
      setIsSubmitting(true);
      setSubmitError(null);

      if (!event?.id) {
        throw new Error("Event ID is required");
      }

      // Get email and full name from form
      const email = formAnswers["email"];
      const fullName = formAnswers["full_name"];

      if (!email || !fullName) {
        throw new Error("Email and full name are required");
      }

      // Create or get user via API
      const userResponse = await fetch("/api/auth/create-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, fullName }),
      });

      if (!userResponse.ok) {
        const errorData = await userResponse.json();
        throw new Error(errorData.error || "Failed to create user account");
      }

      const { userId } = await userResponse.json();

      // Calculate isFree early for email resends
      const hasTicket = !!selectedTicket;
      const hasPaidTickets = eventTickets.some((t) => t.price > 0);
      const isFree = hasTicket
        ? selectedTicket.price === 0
        : !hasPaidTickets && (eventDetails?.is_free ?? true);

      // Check for existing registration in event_registrations
      const { data: existingRegs } = await supabase
        .from("event_registrations")
        .select("id, status")
        .eq("event_id", event.id)
        .eq("user_id", userId)
        .limit(1);

      if (existingRegs && existingRegs.length > 0) {
        const existingReg = existingRegs[0];

        // Fetch existing invoice for this registration
        const { data: existingInvoice } = await supabase
          .from("event_invoices")
          .select("id")
          .eq("registration_id", existingReg.id)
          .limit(1);

        // Resend email
        try {
          await fetch("/api/send-registration-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              to: email,
              fullName: fullName,
              eventTitle: event?.title || "Event",
              registrationId: existingReg.id,
              status: existingReg.status,
              isFree: isFree,
              invoiceId: existingInvoice?.[0]?.id,
            }),
          });
        } catch (emailError) {
          console.error("Failed to resend email:", emailError);
        }
        setSubmitError(`You are already registered for this event. Your registration status is: ${existingReg.status}. We've resent the email to ${email}. Please check your inbox/spam.`);
        setRegistrationResult(existingReg);
        setStep(4);
        return;
      }

      // Check for existing user_event
      const { data: existingUserEvents } = await supabase
        .from("user_events")
        .select("id, status, registration_id")
        .eq("event_id", event.id)
        .eq("user_id", userId)
        .limit(1);

      if (existingUserEvents && existingUserEvents.length > 0) {
        const existingUserEvent = existingUserEvents[0];

        // Fetch existing invoice for this registration
        let existingInvoiceId: string | undefined = undefined;
        if (existingUserEvent.registration_id) {
          const { data: existingInvoice } = await supabase
            .from("event_invoices")
            .select("id")
            .eq("registration_id", existingUserEvent.registration_id)
            .limit(1);
          existingInvoiceId = existingInvoice?.[0]?.id;
        }

        // Resend email
        try {
          await fetch("/api/send-registration-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              to: email,
              fullName: fullName,
              eventTitle: event?.title || "Event",
              registrationId: existingUserEvent.id,
              status: existingUserEvent.status,
              isFree: isFree,
              invoiceId: existingInvoiceId,
            }),
          });
        } catch (emailError) {
          console.error("Failed to resend email:", emailError);
        }
        setSubmitError(`You are already registered for this event. Your status is: ${existingUserEvent.status}. We've resent the email to ${email}. Please check your inbox/spam.`);
        setRegistrationResult({ id: existingUserEvent.id, status: existingUserEvent.status });
        setStep(4);
        return;
      }

      const requiresApproval = eventDetails?.requires_approval ?? false;

      let registrationStatus:
        | "confirmed"
        | "pending_payment"
        | "pending_approval";

      // ---- STATUS DECISION MATRIX ----
      if (requiresApproval) {
        registrationStatus = "pending_approval";
      } else if (isFree) {
        registrationStatus = "confirmed";
      } else {
        registrationStatus = "pending_payment";
      }

      // ---- CREATE REGISTRATION ----
      const registration = await createEventRegistration({
        eventId: event.id,
        userId,
        ticketId: hasTicket ? selectedTicket!.id : null,
        status: registrationStatus,
        answers: JSON.stringify(formAnswers),
      });

      // ---- CREATE INVOICE AND SEND EMAIL ----
      let invoiceId: string | undefined = undefined;

      if (registrationStatus === "pending_payment" && hasTicket && selectedTicket) {
        const invoice = await createEventInvoice({
          registrationId: registration.id,
          userId,
          amount: selectedTicket.price,
          currency: selectedTicket.currency,
        });
        invoiceId = invoice?.id;
      }

      // ---- CREATE USER_EVENTS RECORD ----
      const { error: userEventError } = await supabase.from("user_events").upsert(
        {
          user_id: userId,
          event_id: event.id,
          registration_id: registration.id,
          invoice_id: invoiceId || null,
          status: registrationStatus === "confirmed" ? "attending" : "registered",
        },
        {
          onConflict: "user_id,event_id",
        }
      );

      if (userEventError) {
        console.error("Failed to create user_events record:", userEventError);
      }

      // ---- SEND EMAIL ----
      try {
        await fetch("/api/send-registration-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: email,
            fullName: fullName,
            eventTitle: event?.title || "Event",
            registrationId: registration.id,
            status: registrationStatus,
            isFree: isFree,
            invoiceId: invoiceId,
          }),
        });
      } catch (emailError) {
        console.error("Failed to send email:", emailError);
      }

      // ---- FRONTEND RESULT ----
      setRegistrationResult({
        ...registration,
        status: registrationStatus,
      });
      setStep(4);
    } catch (error: any) {
      console.error("Registration failed:", error);
      setSubmitError(error.message || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function validateRequiredFields(
    fields: any[],
    formAnswers: Record<string, any>,
  ): { valid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};

    for (const field of fields) {
      if (!field.is_required) continue;

      const value = formAnswers[field.id];

      if (
        value === undefined ||
        value === null ||
        (typeof value === "string" && value.trim() === "")
      ) {
        errors[field.id] = `${field.label} is required`;
      }
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  }

  const hasMissingRequiredFields = formFields.some(
    (f) =>
      f.is_required && (!formAnswers[f.id] || formAnswers[f.id].trim() === ""),
  );

  const ProgressHeader = () => (
    <div className="flex items-center justify-center mb-8 gap-2 md:gap-4">
      {[1, 2, 3].map((i) => (
        <React.Fragment key={i}>
          <div
            className={`flex items-center gap-2 ${
              step >= i ? "text-primary font-bold" : "text-slate-400"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                step >= i ? "border-primary bg-blue-50" : "border-slate-200"
              }`}
            >
              {step > i ? <CheckCircle2 size={16} /> : i}
            </div>
            <span className="hidden md:inline text-sm">
              {i === 1 ? "Tickets" : i === 2 ? "Your Info" : "Checkout"}
            </span>
          </div>
          {i < 3 && (
            <div
              className={`w-8 md:w-16 h-0.5 ${
                step > i ? "bg-primary" : "bg-slate-200"
              }`}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  const isEventFull =
    eventDetails?.capacity && eventDetails?.capacity === eventDetails.capacity;

  if (loading) return <Loading />;

  if (!event) {
    return <NotFoundPage />;
  }

  if (!loading && eventDetails && eventDetails.registration_open === false) {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-800 p-8 text-white text-center">
              <h1 className="text-3xl font-black mb-2">Registration Closed</h1>
              <p className="text-slate-300">{event?.title}</p>
            </div>

            <div className="p-10 text-center">
              <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock size={40} />
              </div>

              <p className="text-slate-600 max-w-md mx-auto mb-8">
                This event is not accepting registrations at the moment. Please
                check back later or explore other upcoming events.
              </p>

              <Link href="/events">
                <button className="bg-primary text-white px-8 py-4 rounded-xl font-bold hover:bg-primary/80 transition-all">
                  Browse Other Events
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isEventFull) {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-800 p-8 text-white text-center">
              <h1 className="text-3xl font-black mb-2">Event Full</h1>
              <p className="text-slate-300">{event.title}</p>
            </div>

            <div className="p-10 text-center">
              <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <User size={40} />
              </div>

              <p className="text-slate-600 max-w-md mx-auto mb-8">
                This event has reached its maximum capacity.
                <br />
                Registration is now closed.
              </p>

              <Link href="/events">
                <button className="bg-primary text-white px-8 py-4 rounded-xl font-bold hover:bg-primary/80 transition-all">
                  Browse Other Events
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-8">
          <div className="bg-primary p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
              <Zap size={200} />
            </div>
            <div className="relative z-10">
              <span className="px-3 py-1 bg-primary/30 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-widest border border-white">
                Official Event
              </span>
              <h1 className="text-3xl font-black mt-4 mb-2">
                {event?.title ?? ""}
              </h1>
              <div className="flex flex-wrap gap-4 text-blue-100 text-sm">
                <div className="flex items-center gap-1">
                  <Calendar size={14} />{" "}
                  {new Date(event?.start_date).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={14} /> {formatTime(new Date(event?.start_date))}
                </div>
                <div className="flex items-center gap-1">
                  <MapPin size={14} /> {event?.location}
                </div>
              </div>
            </div>
          </div>

          <div className="p-8">
            {step < 4 && <ProgressHeader />}

            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="text-center mb-8">
                  <h2 className="text-xl font-bold">
                    {isFree && eventTickets.length === 0
                      ? "Free Event"
                      : "Select your ticket"}
                  </h2>
                  <p className="text-slate-500">
                    {isFree && eventTickets.length === 0
                      ? "No ticket selection is required for this event."
                      : "Choose the experience that fits you best."}
                  </p>
                </div>

                {isFree || eventTickets.length === 0 ? (
                  <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
                    <div className="flex justify-center mb-4">
                      <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                        <CheckCircle2 size={24} />
                      </div>
                    </div>
                    <p className="font-bold text-green-700">
                      This is a free event
                    </p>
                    <p className="text-sm text-green-600 mt-1">
                      You can proceed directly to registration.
                    </p>
                  </div>
                ) : (
                  /* 🎟️ CASE 2 & 3: Tickets exist */
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {eventTickets.map((ticket) => (
                      <button
                        key={ticket.id}
                        onClick={() => setSelectedTicket(ticket)}
                        className={`relative p-6 rounded-2xl border-2 text-left transition-all ${
                          selectedTicket?.id === ticket.id
                            ? "border-primary bg-blue-50/50 shadow-md ring-4 ring-blue-500/10"
                            : "border-slate-100 bg-white hover:border-slate-300"
                        }`}
                      >
                        <h3 className="font-bold text-lg">{ticket.name}</h3>
                        <p className="text-xs text-slate-500 mb-4">
                          {ticket.description}
                        </p>
                        <div className="text-2xl font-black text-primary">
                          {ticket.price.toLocaleString()}{" "}
                          <span className="text-xs">{ticket.currency}</span>
                        </div>
                        {selectedTicket?.id === ticket.id && (
                          <div className="absolute top-4 right-4 text-primary">
                            <CheckCircle2 size={24} />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* 👉 Footer */}
                <div className="flex justify-end mt-8">
                  <button
                    disabled={
                      !isFree && eventTickets.length > 0 && !selectedTicket
                    }
                    onClick={handleNext}
                    className="bg-primary text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/80 disabled:opacity-50 transition-all shadow-lg shadow-blue-200"
                  >
                    Continue <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-center gap-2 mb-6">
                  <button
                    onClick={handleBack}
                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <h2 className="text-xl font-bold">Registration Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {mergedFormFields.map((field) => (
                    <div key={field.id} className="flex flex-col">
                      <label className="text-sm font-semibold text-slate-700 mb-1.5">
                        {field.label}
                        {field.is_required && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </label>

                      {field.field_type === "select" && (
                        <select
                          className="w-full p-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 outline-none"
                          value={formAnswers[field.id] ?? ""}
                          onChange={(e) => {
                            handleFieldChange(field.id, e.target.value);
                            if (formErrors[field.id]) {
                              setFormErrors((prev) => {
                                const copy = { ...prev };
                                delete copy[field.id];
                                return copy;
                              });
                            }
                          }}
                        >
                          <option value="">Select option...</option>
                          {field.options?.map((opt: string) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      )}

                      {field.field_type === "textarea" && (
                        <textarea
                          rows={4}
                          placeholder={field.placeholder ?? ""}
                          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 outline-none"
                          value={formAnswers[field.id] ?? ""}
                          onChange={(e) => {
                            handleFieldChange(field.id, e.target.value);
                            if (formErrors[field.id]) {
                              setFormErrors((prev) => {
                                const copy = { ...prev };
                                delete copy[field.id];
                                return copy;
                              });
                            }
                          }}
                        />
                      )}

                      {["text", "email", "number", "phone"].includes(
                        field.field_type,
                      ) && (
                        <input
                          type={field.field_type}
                          placeholder={
                            field.placeholder ?? `Enter ${field.label}`
                          }
                          className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 outline-none"
                          value={formAnswers[field.id] ?? ""}
                          onChange={(e) => {
                            handleFieldChange(field.id, e.target.value);
                            if (formErrors[field.id]) {
                              setFormErrors((prev) => {
                                const copy = { ...prev };
                                delete copy[field.id];
                                return copy;
                              });
                            }
                          }}
                        />
                      )}
                      {formErrors[field.id] && (
                        <p className="text-xs text-red-500 mt-1">
                          {formErrors[field.id]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {eventDetails?.requires_approval && (
                  <div className="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3 text-amber-800 text-sm">
                    <Info className="shrink-0" size={18} />
                    <p>
                      This event requires host approval. You will be notified
                      once your registration is reviewed.
                    </p>
                  </div>
                )}

                <div className="flex justify-between mt-10">
                  <button
                    onClick={handleBack}
                    className="px-6 py-3 font-bold text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    Back
                  </button>

                  <button
                    onClick={handleNext}
                    className="bg-primary text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/80 transition-all shadow-lg shadow-blue-200"
                    disabled={hasMissingRequiredFields}
                  >
                    Review Order <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="animate-in fade-in slide-in-from-bottom-4">
                <h2 className="text-xl font-bold mb-6">Review & Complete</h2>

                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 mb-6">
                  <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg border shadow-sm">
                        <Ticket className="text-primary" size={20} />
                      </div>
                      <div>
                        <div className="font-bold">
                          {isFree && !selectedTicket
                            ? "Free Entry"
                            : `${selectedTicket?.name} Ticket`}
                        </div>
                        <div className="text-xs text-slate-500">
                          {event.title}
                        </div>
                      </div>
                    </div>

                    <div className="text-lg font-black">
                      {isFree
                        ? "FREE"
                        : `${selectedTicket?.price.toLocaleString()} ${
                            selectedTicket?.currency
                          }`}
                    </div>
                  </div>

                  {!isFree && selectedTicket && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Subtotal</span>
                        <span>
                          {selectedTicket.price.toLocaleString()}{" "}
                          {selectedTicket.currency}
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Processing Fee</span>
                        <span>0 {selectedTicket.currency}</span>
                      </div>

                      <div className="flex justify-between text-lg font-bold pt-2 text-primary">
                        <span>Total to Pay</span>
                        <span>
                          {selectedTicket.price.toLocaleString()}{" "}
                          {selectedTicket.currency}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* FORM REVIEW */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8">
                  <div className="flex items-center gap-2 mb-4 font-bold text-slate-800">
                    <ShieldCheck size={18} className="text-green-600" />
                    Registration Information
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {formFields.slice(0, 4).map((f) => (
                      <div key={f.id}>
                        <p className="text-[10px] uppercase font-bold text-slate-400">
                          {f.label}
                        </p>
                        <p className="text-sm font-medium">
                          {formAnswers[f.id] || "—"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <button
                    onClick={handleBack}
                    className="text-slate-500 font-bold"
                  >
                    Back
                  </button>

                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="bg-primary text-white px-10 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50 transition-all shadow-xl shadow-blue-200"
                  >
                    {isSubmitting ? (
                      <>Processing...</>
                    ) : (
                      <>
                        {eventDetails.requires_approval
                          ? "Submit Application"
                          : isFree
                            ? "Complete Registration"
                            : "Complete Order"}
                        <ChevronRight size={18} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {step === 4 && registrationResult && (
              <div className="text-center py-12 animate-in zoom-in-95 duration-500">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 size={40} />
                </div>

                <h2 className="text-3xl font-black mb-2">
                  {registrationResult.status === "pending_approval"
                    ? "Application Submitted!"
                    : registrationResult.status === "pending_payment"
                      ? "Order Created!"
                      : "Registration Confirmed!"}
                </h2>

                <p className="text-slate-500 mb-8 max-w-sm mx-auto">
                  {registrationResult.status === "pending_approval" &&
                    "Your registration is under review. You'll receive an email once a decision is made. Please check your email (and spam folder) for updates."}

                  {registrationResult.status === "pending_payment" &&
                    "Your registration is saved. Payment information has been sent to your email. If you don't see it, check your spam or reach out to support@techinika.com."}

                  {registrationResult.status === "confirmed" &&
                    "Your registration is confirmed! Check-in information has been sent to your email. If you don't see it, check your spam or reach out to support@techinika.com."}

                  {submitError && (
                    <span className="text-red-500 block mt-2 font-medium">{submitError}</span>
                  )}
                </p>

                <div className="bg-white border-2 border-slate-100 rounded-3xl p-8 max-w-sm mx-auto shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-2 bg-primary" />

                  <div className="flex justify-between items-start mb-6">
                    <div className="text-left">
                      <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">
                        Registration ID
                      </p>
                      <p className="font-mono text-sm font-bold">
                        {registrationResult.id}
                      </p>
                    </div>

                    <div className="px-2 py-1 bg-amber-100 text-amber-700 text-[10px] font-bold rounded uppercase">
                      {registrationResult.status.replace("_", " ")}
                    </div>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-2xl mb-6 flex items-center justify-center border border-slate-100">
                    <div className="relative">
                      <QrCode
                        size={140}
                        className={
                          registrationResult.status !== "confirmed"
                            ? "opacity-10 grayscale"
                            : "text-slate-800"
                        }
                      />

                      {registrationResult.status !== "confirmed" && (
                        <div className="absolute inset-0 flex items-center justify-center flex-col gap-1">
                          <Clock
                            size={32}
                            className="text-amber-500 animate-pulse"
                          />
                          <span className="text-[10px] font-bold text-amber-600 uppercase">
                            Action Pending
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-left space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Attendee</span>
                      <span className="font-bold">
                        {formAnswers["full_name"]}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Ticket</span>
                      <span className="font-bold">
                        {isFree
                          ? "Free Entry"
                          : registrationResult.ticket?.name}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-10 flex gap-4 justify-center">
                  {registrationResult.status === "confirmed" && (
                    <button className="px-8 py-3 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300 transition-all">
                      Download Ticket
                    </button>
                  )}

                  <Link href="/events">
                    <button
                      onClick={() => window.location.reload()}
                      className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/80 transition-all"
                    >
                      Back to Events
                    </button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-8 text-slate-400 text-xs uppercase font-bold tracking-widest">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} /> Secure Payment
          </div>
          <div className="flex items-center gap-2">
            <Zap size={16} /> Instant Checkout
          </div>
          <div className="flex items-center gap-2">
            <User size={16} /> Support Available
          </div>
        </div>
      </div>
    </div>
  );
}
