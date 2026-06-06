"use client";

import React, { useState, useEffect } from "react";
import {
  getEventBySlug,
  getEventFormFields,
  getEventMetaDetails,
  getEventTickets,
} from "@/supabase/crud/GET/event";
import Loading from "@/app/loading";
import { EventInterface } from "@/types/event";
import NotFoundPage from "@/app/not-found";
import supabase from "@/supabase/supabase";

import {
  DEFAULT_FORM_FIELDS,
  validateRequiredFields,
  handleEventRegistration,
} from "@/components/parts/events/eventRegistration";
import RegistrationEventInfo from "@/components/parts/events/RegistrationEventInfo";
import RegistrationProgress from "@/components/parts/events/RegistrationProgress";
import RegistrationTicketStep from "@/components/parts/events/RegistrationTicketStep";
import RegistrationForm from "@/components/parts/events/RegistrationForm";
import RegistrationReviewStep from "@/components/parts/events/RegistrationReviewStep";
import RegistrationSuccessStep from "@/components/parts/events/RegistrationSuccessStep";
import {
  RegistrationClosed,
  EventFull,
} from "@/components/parts/events/RegistrationStatusPages";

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

        const { data: { user } } = await supabase.auth.getUser();
        if (user && data?.id) {
          const { data: existingRegs } = await supabase
            .from("event_registrations")
            .select("id, status")
            .eq("event_id", data.id)
            .eq("user_id", user.id)
            .limit(1);

          if (existingRegs && existingRegs.length > 0) {
            setSubmitError(
              `You are already registered for this event. Please check your email for details.`,
            );
            setRegistrationResult(existingRegs[0]);
            setStep(4);
          }
        }
      } catch {
        setEvent(null);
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
      const { valid, errors } = validateRequiredFields(
        mergedFormFields,
        formAnswers,
      );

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
    await handleEventRegistration(
      { event, eventDetails, eventTickets, selectedTicket, formAnswers },
      { setSubmitError, setStep, setRegistrationResult, setIsSubmitting },
    );
  }

  const hasMissingRequiredFields = formFields.some(
    (f) =>
      f.is_required &&
      (!formAnswers[f.id] || formAnswers[f.id].trim() === ""),
  );

  const isEventFull = !!(
    eventDetails?.capacity &&
    eventDetails?.registrations_count &&
    eventDetails?.registrations_count >= eventDetails.capacity
  );

  if (loading) return <Loading />;

  if (!event) {
    return <NotFoundPage />;
  }

  if (!loading && eventDetails && eventDetails.registration_open === false) {
    return <RegistrationClosed event={event} />;
  }

  if (isEventFull) {
    return <EventFull event={event} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-8">
          <RegistrationEventInfo event={event} />

          <div className="p-8">
            {step < 4 && <RegistrationProgress step={step} />}

            {step === 1 && (
              <RegistrationTicketStep
                isFree={isFree}
                eventTickets={eventTickets}
                selectedTicket={selectedTicket}
                onSelectTicket={setSelectedTicket}
                onNext={handleNext}
              />
            )}

            {step === 2 && (
              <RegistrationForm
                mergedFormFields={mergedFormFields}
                formAnswers={formAnswers}
                formErrors={formErrors}
                handleFieldChange={handleFieldChange}
                setFormErrors={setFormErrors}
                eventDetails={eventDetails}
                handleBack={handleBack}
                handleNext={handleNext}
                hasMissingRequiredFields={hasMissingRequiredFields}
              />
            )}

            {step === 3 && (
              <RegistrationReviewStep
                isFree={isFree}
                selectedTicket={selectedTicket}
                event={event}
                formFields={formFields}
                formAnswers={formAnswers}
                handleBack={handleBack}
                handleSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                eventDetails={eventDetails}
              />
            )}

            {step === 4 && registrationResult && (
              <RegistrationSuccessStep
                registrationResult={registrationResult}
                submitError={submitError}
                formAnswers={formAnswers}
                isFree={isFree}
                selectedTicket={selectedTicket}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
