"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  getEventBySlug,
  getEventFormFields,
  getEventMetaDetails,
  getEventTickets,
} from "@/supabase/crud/GET/event";
import Loading from "@/app/loading";
import { EventInterface } from "@/types/event";
import NotFoundPage from "@/app/not-found";

import {
  DEFAULT_FORM_FIELDS,
  validateRequiredFields,
  handleEventRegistration,
  type RegistrationSubmitResponse,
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

interface EventRegistrationProps {
  eventSlug: string;
  initialEvent?: EventInterface | null;
  initialDetails?: any;
  initialTickets?: any[];
  initialFormFields?: any[];
  initialRegistrationCount?: number;
}

export default function EventRegistration({
  eventSlug,
  initialEvent,
  initialDetails,
  initialTickets,
  initialFormFields,
  initialRegistrationCount,
}: EventRegistrationProps) {
  const hasServerSeed = initialEvent !== undefined;

  const [step, setStep] = useState(1);
  const [event, setEvent] = useState<EventInterface | null>(initialEvent ?? null);
  const [eventDetails, setEventDetails] = useState<any>(initialDetails ?? null);
  const [eventTickets, setEventTickets] = useState<any[]>(initialTickets ?? []);
  const [formFields, setFormFields] = useState<any[]>(initialFormFields ?? []);
  const [registrationCount, setRegistrationCount] = useState<number>(
    initialRegistrationCount ?? Number(initialDetails?.registrations_count || 0),
  );
  const [selectedTicket, setSelectedTicket] = useState<any>(() => {
    const activeAvailable = (initialTickets ?? []).filter((t) => !t.is_sold_out);
    return activeAvailable.length === 1 ? activeAvailable[0] : null;
  });
  const [formAnswers, setFormAnswers] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationResult, setRegistrationResult] =
    useState<RegistrationSubmitResponse | null>(null);
  const [loading, setLoading] = useState(!hasServerSeed);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (hasServerSeed) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getEventBySlug(eventSlug);
        if (!data) {
          setEvent(null);
          return;
        }

        const [details, tickets, fields] = await Promise.all([
          getEventMetaDetails(data.id),
          getEventTickets(data.id),
          getEventFormFields(data.id),
        ]);

        setEvent(data);
        setEventDetails(details ?? null);
        setEventTickets(tickets ?? []);
        setFormFields(fields ?? []);
        setRegistrationCount(Number(details?.registrations_count || 0));

        const available = (tickets ?? []).filter((t: any) => !t.is_sold_out);
        if (available.length === 1) {
          setSelectedTicket(available[0]);
        }
      } catch {
        setEvent(null);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [eventSlug, hasServerSeed]);

  const mergedFormFields = useMemo(() => {
    return [...DEFAULT_FORM_FIELDS, ...(formFields ?? [])];
  }, [formFields]);

  const hasPaidTickets = useMemo(() => {
    return eventTickets.some((t) => Number(t.price) > 0);
  }, [eventTickets]);

  const isFree = useMemo(() => {
    if (eventTickets.length > 0) {
      return !hasPaidTickets;
    }
    return eventDetails?.is_free ?? true;
  }, [eventTickets, eventDetails, hasPaidTickets]);

  const requiresTickets = useMemo(() => {
    return eventTickets.length > 0 || eventDetails?.is_free === false;
  }, [eventTickets.length, eventDetails?.is_free]);

  useEffect(() => {
    setFormAnswers((prev) => {
      const next: Record<string, any> = {};
      mergedFormFields.forEach((field) => {
        if (field.field_type === "checkbox") {
          next[field.id] = prev[field.id] ?? false;
        } else {
          next[field.id] = prev[field.id] ?? "";
        }
      });
      return next;
    });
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
  const handleBack = () => setStep((s) => Math.max(1, s - 1));

  async function handleSubmit() {
    await handleEventRegistration(
      { event, selectedTicket, formAnswers },
      { setSubmitError, setStep, setRegistrationResult, setIsSubmitting },
    );
  }

  const hasMissingRequiredFields = mergedFormFields.some((f) => {
    if (!f.is_required) return false;
    const val = formAnswers[f.id];
    if (f.field_type === "checkbox") return !val;
    if (typeof val === "string") return val.trim() === "";
    return val === undefined || val === null;
  });

  const capacity = Number(eventDetails?.capacity || 0);
  const isEventFull = capacity > 0 && registrationCount >= capacity;

  if (loading) return <Loading />;

  if (!event) {
    return <NotFoundPage />;
  }

  if (
    event.status === "Past" ||
    (eventDetails && eventDetails.registration_open === false)
  ) {
    return <RegistrationClosed event={event} />;
  }

  if (isEventFull) {
    return <EventFull event={event} />;
  }

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden mb-8">
          <RegistrationEventInfo event={event} />

          <div className="p-6 sm:p-8">
            {step < 4 && <RegistrationProgress step={step} />}

            {step === 1 && (
              <RegistrationTicketStep
                isFree={isFree}
                requiresTickets={requiresTickets}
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
                formFields={mergedFormFields}
                formAnswers={formAnswers}
                handleBack={handleBack}
                handleSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                eventDetails={eventDetails}
                submitError={submitError}
              />
            )}

            {step === 4 && registrationResult && (
              <RegistrationSuccessStep
                registrationResult={registrationResult}
                submitError={submitError}
                formAnswers={formAnswers}
                isFree={isFree}
                selectedTicket={selectedTicket}
                event={event}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
