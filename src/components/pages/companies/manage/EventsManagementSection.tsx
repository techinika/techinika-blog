"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  Save,
  Search,
  Send,
  Ticket,
  Trash2,
  Upload,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import QrScannerPanel from "@/components/parts/events/QrScannerPanel";
import type {
  CompanyEventSummary,
  EventDetailBundle,
  EventFormFieldItem,
  EventPartnerItem,
  EventScheduleItem,
  EventSpeakerItem,
  EventTicketItem,
} from "./types";

interface EventsManagementSectionProps {
  companyId: string;
  defaultOrgEmail: string | null;
}

type StudioTab =
  | "overview"
  | "tickets"
  | "schedule"
  | "speakers"
  | "form_fields"
  | "partners"
  | "registrations";

interface ScanResult {
  valid: boolean;
  verdict: string;
  message: string;
  tokenVerified: boolean;
  ticket: {
    registrationId: string;
    status: string;
    ticketName: string;
    amount: number;
    currency: string;
    attendeeName: string;
    attendeeEmail: string;
    checkedInAt: string | null;
    checkedInBy?: string | null;
  } | null;
}

function toLocalDatetimeInput(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return "TBA";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "TBA";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function EventsManagementSection({
  companyId,
  defaultOrgEmail,
}: EventsManagementSectionProps) {
  const [events, setEvents] = useState<CompanyEventSummary[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [cloningEventId, setCloningEventId] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [newEvent, setNewEvent] = useState({
    title: "",
    location: "Kigali, Rwanda",
    format: "Workshop",
    status: "Upcoming",
    publish_status: "published",
    start_date: "",
    end_date: "",
    registration_mode: "internal" as "internal" | "external",
    external_link: "",
    cover_image_url: "",
    seo_description: "",
    full_description: "",
    is_free: true,
    registration_open: true,
    requires_approval: false,
    capacity: "",
    organizer_emails: defaultOrgEmail || "",
    initialTicketName: "General Admission",
    initialTicketPrice: "0",
    initialTicketCurrency: "RWF",
    initialTicketQuantity: "",
  });

  // Selected Event Studio
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [detail, setDetail] = useState<EventDetailBundle | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [activeTab, setActiveTab] = useState<StudioTab>("overview");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [savingSection, setSavingSection] = useState(false);
  const [confirmDeleteEvent, setConfirmDeleteEvent] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingSpeakerPhoto, setUploadingSpeakerPhoto] = useState(false);

  // Overview edit state
  const [overviewForm, setOverviewForm] = useState({
    title: "",
    location: "",
    format: "Workshop",
    status: "Upcoming",
    publish_status: "published",
    start_date: "",
    end_date: "",
    registration_mode: "internal" as "internal" | "external",
    external_link: "",
    cover_image_url: "",
    image_ref: null as string | null,
    seo_description: "",
    full_description: "",
    organizer_emails: "",
    faqs: [] as Array<{ question: string; answer: string }>,
    is_free: true,
    registration_open: true,
    requires_approval: false,
    capacity: "",
  });

  // Ticket edit state
  const [editingTicketId, setEditingTicketId] = useState<string | null>(null);
  const [ticketForm, setTicketForm] = useState({
    name: "",
    description: "",
    price: "0",
    currency: "RWF",
    quantity: "",
    sales_start: "",
    sales_end: "",
    is_active: true,
    is_sold_out: false,
  });

  // Schedule edit state
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(
    null,
  );
  const [scheduleForm, setScheduleForm] = useState({
    session_title: "",
    session_description: "",
    session_start: "",
    session_end: "",
    location: "",
    speakers: [] as string[],
  });

  // Speaker edit state
  const [editingSpeakerId, setEditingSpeakerId] = useState<string | null>(null);
  const [speakerForm, setSpeakerForm] = useState({
    name: "",
    title: "",
    org_name: "",
    profile_picture: "",
    bio: "",
    note: "",
  });

  // Form field edit state
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [fieldForm, setFieldForm] = useState({
    label: "",
    field_type: "text",
    placeholder: "",
    options: "",
    is_required: false,
    is_active: true,
    sort_order: "0",
  });

  // Partner edit state
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null);
  const [partnerSearch, setPartnerSearch] = useState("");
  const [partnerForm, setPartnerForm] = useState({
    partnerCompanyId: "",
    relationship: "partner",
    note: "",
  });

  // Registration & QR Check-in state
  const [regSearch, setRegSearch] = useState("");
  const [regFilter, setRegFilter] = useState<
    "all" | "confirmed" | "checked_in" | "pending" | "cancelled"
  >("all");
  const [regPage, setRegPage] = useState(1);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [autoCheckIn, setAutoCheckIn] = useState(true);
  const [verifyingQr, setVerifyingQr] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [cancellingRegId, setCancellingRegId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [notifyOnCancel, setNotifyOnCancel] = useState(true);

  // Attendee Broadcast state
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [broadcastAudience, setBroadcastAudience] = useState<
    "confirmed" | "checked_in" | "all_active"
  >("confirmed");
  const [broadcastSubject, setBroadcastSubject] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [sendingBroadcast, setSendingBroadcast] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const res = await fetch(
        `/api/companies/manage/events?companyId=${encodeURIComponent(companyId)}`,
        { credentials: "include", cache: "no-store" },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to load company events.");
      }
      setEvents(data.events || []);
    } catch (err) {
      setListError(
        err instanceof Error ? err.message : "Could not load events.",
      );
    } finally {
      setLoadingList(false);
    }
  }, [companyId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadEvents();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadEvents]);

  const syncOverviewFromBundle = (bundle: EventDetailBundle) => {
    const ext = bundle.event.external_link || "register";
    const isExternal = ext !== "register" && /^https?:\/\//i.test(ext);
    setOverviewForm({
      title: bundle.event.title || "",
      location: bundle.event.location || "",
      format: bundle.event.format || "Workshop",
      status: bundle.event.status || "Upcoming",
      publish_status: bundle.event.publish_status || "published",
      start_date: toLocalDatetimeInput(bundle.event.start_date),
      end_date: toLocalDatetimeInput(bundle.event.end_date),
      registration_mode: isExternal ? "external" : "internal",
      external_link: isExternal ? ext : "",
      cover_image_url:
        bundle.event.cover_image_url || bundle.event.image?.url || "",
      image_ref: bundle.event.image_ref ?? null,
      seo_description: bundle.event.seo_description || "",
      full_description: bundle.event.full_description || "",
      organizer_emails: (bundle.event.organizer_emails || []).join(", "),
      faqs: Array.isArray(bundle.event.faqs) ? bundle.event.faqs : [],
      is_free: bundle.meta?.is_free ?? true,
      registration_open: bundle.meta?.registration_open ?? true,
      requires_approval: bundle.meta?.requires_approval ?? false,
      capacity:
        bundle.meta?.capacity !== null && bundle.meta?.capacity !== undefined
          ? String(bundle.meta.capacity)
          : "",
    });
  };

  const loadEventDetail = useCallback(
    async (
      eventId: string,
      opts?: {
        regPage?: number;
        regStatus?: string;
        regQ?: string;
        partnerQ?: string;
        syncOverview?: boolean;
      },
    ) => {
      setLoadingDetail(true);
      try {
        const params = new URLSearchParams({
          companyId,
          regPage: String(opts?.regPage ?? regPage),
          regLimit: "50",
          regStatus: opts?.regStatus ?? regFilter,
        });
        const qReg = (opts?.regQ ?? regSearch).trim();
        if (qReg) params.set("regQ", qReg);
        const qPartner = (opts?.partnerQ ?? partnerSearch).trim();
        if (qPartner) params.set("partnerQ", qPartner);

        const res = await fetch(
          `/api/companies/manage/events/${eventId}?${params.toString()}`,
          { credentials: "include", cache: "no-store" },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Failed to load event workspace.");
        }
        const bundle = data as EventDetailBundle;
        setDetail(bundle);
        if (opts?.syncOverview !== false) {
          syncOverviewFromBundle(bundle);
        }
      } catch (err) {
        setFeedback({
          type: "error",
          text:
            err instanceof Error ? err.message : "Could not load event data.",
        });
      } finally {
        setLoadingDetail(false);
      }
    },
    [companyId, partnerSearch, regFilter, regPage, regSearch],
  );

  const openStudio = (eventId: string, tab: StudioTab = "overview") => {
    setSelectedEventId(eventId);
    setActiveTab(tab);
    setConfirmDeleteEvent(false);
    setScanResult(null);
    setScanError(null);
    setFeedback(null);
    setRegPage(1);
    setRegFilter("all");
    setRegSearch("");
    setPartnerSearch("");
    setCancellingRegId(null);
    setCancelReason("");
    setShowBroadcast(false);
    void loadEventDetail(eventId, {
      regPage: 1,
      regStatus: "all",
      regQ: "",
      partnerQ: "",
      syncOverview: true,
    });
  };

  // Debounced server-side refresh for registration filters/pagination and partner search
  useEffect(() => {
    if (!selectedEventId) return;
    const timer = setTimeout(() => {
      void loadEventDetail(selectedEventId, { syncOverview: false });
    }, 260);
    return () => clearTimeout(timer);
  }, [selectedEventId, regPage, regFilter, regSearch, partnerSearch, loadEventDetail]);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      const payload: Record<string, unknown> = {
        companyId,
        title: newEvent.title.trim(),
        location: newEvent.location.trim(),
        format: newEvent.format,
        status: newEvent.status,
        publish_status: newEvent.publish_status,
        start_date: newEvent.start_date,
        end_date: newEvent.end_date || null,
        registration_mode: newEvent.registration_mode,
        external_link: newEvent.external_link.trim(),
        cover_image_url: newEvent.cover_image_url.trim() || null,
        seo_description: newEvent.seo_description.trim(),
        full_description: newEvent.full_description.trim(),
        organizer_emails: newEvent.organizer_emails,
        is_free: newEvent.is_free,
        registration_open: newEvent.registration_open,
        requires_approval: newEvent.requires_approval,
        capacity: newEvent.capacity ? Number(newEvent.capacity) : null,
      };

      if (
        newEvent.registration_mode === "internal" &&
        newEvent.initialTicketName.trim()
      ) {
        payload.initialTicket = {
          name: newEvent.initialTicketName.trim(),
          price: Number(newEvent.initialTicketPrice || 0),
          currency: newEvent.initialTicketCurrency.trim() || "RWF",
          quantity: newEvent.initialTicketQuantity
            ? Number(newEvent.initialTicketQuantity)
            : null,
        };
      }

      const res = await fetch("/api/companies/manage/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to create event.");
      }

      setShowCreateForm(false);
      setNewEvent({
        title: "",
        location: "Kigali, Rwanda",
        format: "Workshop",
        status: "Upcoming",
        publish_status: "published",
        start_date: "",
        end_date: "",
        registration_mode: "internal",
        external_link: "",
        cover_image_url: "",
        seo_description: "",
        full_description: "",
        is_free: true,
        registration_open: true,
        requires_approval: false,
        capacity: "",
        organizer_emails: defaultOrgEmail || "",
        initialTicketName: "General Admission",
        initialTicketPrice: "0",
        initialTicketCurrency: "RWF",
        initialTicketQuantity: "",
      });
      await loadEvents();
      if (data.event?.id) {
        openStudio(data.event.id, "overview");
      }
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Could not create event.",
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDuplicateEvent = async (eventId: string) => {
    setCloningEventId(eventId);
    setListError(null);
    try {
      const res = await fetch("/api/companies/manage/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify({
          companyId,
          duplicateFromEventId: eventId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not duplicate event.");
      }
      await loadEvents();
      if (data.event?.id) {
        openStudio(data.event.id, "overview");
        setFeedback({
          type: "success",
          text: "Event duplicated as draft with tickets, schedule, and form fields.",
        });
      }
    } catch (err) {
      setListError(
        err instanceof Error ? err.message : "Event duplication failed.",
      );
    } finally {
      setCloningEventId(null);
    }
  };

  const handleUploadEventImage = async (
    scope: "event_cover" | "speaker_avatar",
    file: File,
  ) => {
    if (scope === "event_cover") setUploadingCover(true);
    else setUploadingSpeakerPhoto(true);
    setFeedback(null);
    try {
      const form = new FormData();
      form.append("companyId", companyId);
      form.append("scope", scope);
      if (scope === "event_cover" && selectedEventId) {
        form.append("eventId", selectedEventId);
      }
      form.append("file", file);

      const res = await fetch("/api/companies/manage/upload-logo", {
        method: "POST",
        headers: { "X-Requested-With": "XMLHttpRequest" },
        credentials: "include",
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload image.");
      }

      if (scope === "event_cover" && data.url) {
        setOverviewForm((p) => ({
          ...p,
          cover_image_url: data.url,
          image_ref: data.assetId || p.image_ref,
        }));
        setFeedback({
          type: "success",
          text: "Event cover image uploaded and linked.",
        });
      } else if (scope === "speaker_avatar" && data.url) {
        setSpeakerForm((p) => ({ ...p, profile_picture: data.url }));
        setFeedback({
          type: "success",
          text: "Speaker photo uploaded.",
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Image upload failed.",
      });
    } finally {
      if (scope === "event_cover") setUploadingCover(false);
      else setUploadingSpeakerPhoto(false);
    }
  };

  const patchEventSection = async (
    body: Record<string, unknown>,
    successText: string,
  ) => {
    if (!selectedEventId) return false;
    setSavingSection(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/companies/manage/events/${selectedEventId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify({ companyId, ...body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Update failed.");
      }
      await Promise.all([loadEventDetail(selectedEventId), loadEvents()]);
      setFeedback({ type: "success", text: data.message || successText });
      return true;
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Update failed.",
      });
      return false;
    } finally {
      setSavingSection(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!selectedEventId) return;
    setSavingSection(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/companies/manage/events/${selectedEventId}?companyId=${encodeURIComponent(
          companyId,
        )}`,
        {
          method: "DELETE",
          headers: { "X-Requested-With": "XMLHttpRequest" },
          credentials: "include",
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not delete event.");
      }
      setSelectedEventId(null);
      setDetail(null);
      setConfirmDeleteEvent(false);
      await loadEvents();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to delete event.",
      });
      setConfirmDeleteEvent(false);
    } finally {
      setSavingSection(false);
    }
  };

  const runTicketVerification = async (
    qrValue: string,
    action: "verify" | "check_in" | "undo_check_in",
  ) => {
    if (!selectedEventId) return;
    setVerifyingQr(true);
    setScanError(null);
    try {
      const res = await fetch("/api/companies/manage/verify-ticket", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify({
          companyId,
          eventId: selectedEventId,
          qrValue,
          action,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Ticket verification failed.");
      }
      setScanResult(data as ScanResult);
      await Promise.all([loadEventDetail(selectedEventId), loadEvents()]);
    } catch (err) {
      setScanError(
        err instanceof Error ? err.message : "Ticket verification failed.",
      );
    } finally {
      setVerifyingQr(false);
    }
  };

  const handleRegistrationAction = async (
    registrationId: string,
    action: "approve" | "confirm_payment" | "cancel",
    opts?: { reason?: string; notifyAttendee?: boolean },
  ) => {
    if (!selectedEventId) return;
    setActionBusyId(registrationId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/companies/manage/events/${selectedEventId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify({
          companyId,
          section: "registration_status",
          registrationId,
          action,
          ...(action === "cancel"
            ? {
                reason: opts?.reason || "",
                notifyAttendee: opts?.notifyAttendee !== false,
              }
            : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Action failed.");
      }
      setCancellingRegId(null);
      setCancelReason("");
      await Promise.all([
        loadEventDetail(selectedEventId, { syncOverview: false }),
        loadEvents(),
      ]);
      setFeedback({
        type: "success",
        text:
          action === "cancel"
            ? "Registration cancelled."
            : "Registration updated.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update attendee.",
      });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleBroadcastAttendees = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId) return;
    setSendingBroadcast(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/companies/manage/events/${selectedEventId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify({
          companyId,
          section: "broadcast",
          audience: broadcastAudience,
          subject: broadcastSubject.trim(),
          message: broadcastMessage.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not send attendee announcement.");
      }
      setBroadcastSubject("");
      setBroadcastMessage("");
      setShowBroadcast(false);
      setFeedback({
        type: "success",
        text: `Announcement sent via comms worker to ${data.recipientCount || 0} attendee(s).`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to send announcement.",
      });
    } finally {
      setSendingBroadcast(false);
    }
  };

  const filteredRegistrations = useMemo(() => {
    if (!detail) return [];
    return detail.registrations;
  }, [detail]);

  const exportAttendeesCsv = async () => {
    if (!detail || !selectedEventId) return;
    setExportingCsv(true);
    try {
      const params = new URLSearchParams({
        companyId,
        exportCsv: "1",
        regStatus: regFilter,
      });
      if (regSearch.trim()) params.set("regQ", regSearch.trim());

      const res = await fetch(
        `/api/companies/manage/events/${selectedEventId}?${params.toString()}`,
        { credentials: "include", cache: "no-store" },
      );
      const data = (await res.json().catch(() => ({}))) as Partial<EventDetailBundle> & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Could not export registrations.");
      }
      const exportRows = data.registrations || [];
      if (exportRows.length === 0) return;

      const sanitizeCsvCell = (val: unknown): string => {
        const str = String(val ?? "");
        const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
        return `"${safe.replace(/"/g, '""')}"`;
      };
      const answerKeys = Array.from(
        new Set(
          exportRows.flatMap((r) => (r.answers ? Object.keys(r.answers) : [])),
        ),
      );
      const headers = [
        "Registration ID",
        "Name",
        "Email",
        "Phone",
        "Ticket",
        "Amount",
        "Currency",
        "Status",
        "Checked In At",
        "Checked In By",
        "Approved / Confirmed By",
        "Registered At",
        ...answerKeys,
      ];
      const rows = exportRows.map((r) => [
        r.id,
        r.attendeeName,
        r.attendeeEmail,
        r.attendeePhone || "",
        r.ticketName,
        r.amount,
        r.currency,
        r.status,
        r.checkedInAt || "",
        r.checkedInBy || "",
        r.approvedBy || r.invoice?.confirmed_by || "",
        r.createdAt,
        ...answerKeys.map((k) => {
          const v = r.answers?.[k];
          return Array.isArray(v) ? v.join("; ") : v ?? "";
        }),
      ]);
      const csvContent =
        "\uFEFF" +
        [headers, ...rows]
          .map((row) => row.map(sanitizeCsvCell).join(","))
          .join("\r\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${detail.event.slug || "event"}-attendees.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "CSV export failed.",
      });
    } finally {
      setExportingCsv(false);
    }
  };

  // Helper loaders for sub-item edits
  const startEditTicket = (t: EventTicketItem) => {
    setEditingTicketId(t.id);
    setTicketForm({
      name: t.name,
      description: t.description || "",
      price: String(t.price),
      currency: t.currency || "RWF",
      quantity:
        t.quantity !== null && t.quantity !== undefined
          ? String(t.quantity)
          : "",
      sales_start: toLocalDatetimeInput(t.sales_start),
      sales_end: toLocalDatetimeInput(t.sales_end),
      is_active: t.is_active,
      is_sold_out: t.is_sold_out,
    });
  };

  const resetTicketForm = () => {
    setEditingTicketId(null);
    setTicketForm({
      name: "",
      description: "",
      price: "0",
      currency: "RWF",
      quantity: "",
      sales_start: "",
      sales_end: "",
      is_active: true,
      is_sold_out: false,
    });
  };

  const startEditSchedule = (s: EventScheduleItem) => {
    setEditingScheduleId(s.id);
    setScheduleForm({
      session_title: s.session_title,
      session_description: s.session_description || "",
      session_start: toLocalDatetimeInput(s.session_start),
      session_end: toLocalDatetimeInput(s.session_end),
      location: s.location || "",
      speakers: Array.isArray(s.speakers) ? s.speakers : [],
    });
  };

  const resetScheduleForm = () => {
    setEditingScheduleId(null);
    setScheduleForm({
      session_title: "",
      session_description: "",
      session_start: "",
      session_end: "",
      location: "",
      speakers: [],
    });
  };

  const startEditSpeaker = (sp: EventSpeakerItem) => {
    setEditingSpeakerId(sp.speakerId);
    setSpeakerForm({
      name: sp.name || "",
      title: sp.title || "",
      org_name: sp.org_name || "",
      profile_picture: sp.profile_picture || "",
      bio: sp.bio || "",
      note: sp.note || "",
    });
  };

  const resetSpeakerForm = () => {
    setEditingSpeakerId(null);
    setSpeakerForm({
      name: "",
      title: "",
      org_name: "",
      profile_picture: "",
      bio: "",
      note: "",
    });
  };

  const startEditField = (f: EventFormFieldItem) => {
    setEditingFieldId(f.id);
    setFieldForm({
      label: f.label,
      field_type: f.field_type,
      placeholder: f.placeholder || "",
      options: (f.options || []).join(", "),
      is_required: f.is_required,
      is_active: f.is_active,
      sort_order: String(f.sort_order ?? 0),
    });
  };

  const resetFieldForm = () => {
    setEditingFieldId(null);
    setFieldForm({
      label: "",
      field_type: "text",
      placeholder: "",
      options: "",
      is_required: false,
      is_active: true,
      sort_order: "0",
    });
  };

  const startEditPartner = (p: EventPartnerItem) => {
    setEditingPartnerId(p.id);
    setPartnerForm({
      partnerCompanyId: p.company_id,
      relationship: p.relationship || "partner",
      note: p.note || "",
    });
  };

  const resetPartnerForm = () => {
    setEditingPartnerId(null);
    setPartnerForm({
      partnerCompanyId: "",
      relationship: "partner",
      note: "",
    });
  };

  // --- RENDER: STUDIO FOR SELECTED EVENT ---
  if (selectedEventId) {
    const studioTabs: Array<{ id: StudioTab; label: string }> = [
      { id: "overview", label: "Overview & Meta" },
      { id: "tickets", label: `Tickets (${detail?.tickets.length ?? 0})` },
      { id: "schedule", label: `Schedule (${detail?.schedule.length ?? 0})` },
      { id: "speakers", label: `Speakers (${detail?.speakers.length ?? 0})` },
      {
        id: "form_fields",
        label: `Form Fields (${detail?.formFields.length ?? 0})`,
      },
      { id: "partners", label: `Partners (${detail?.partners.length ?? 0})` },
      {
        id: "registrations",
        label: `Attendees & Check-In (${detail?.stats.total ?? 0})`,
      },
    ];

    return (
      <div className="space-y-6">
        {/* Studio Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                setSelectedEventId(null);
                setDetail(null);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Events
            </button>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold text-slate-950 truncate">
                {detail?.event.title || "Loading event..."}
              </h2>
              {detail && (
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {detail.event.format} · {detail.event.status} ·{" "}
                  {detail.event.publish_status === "draft" ? "Draft" : "Published"}{" "}
                  · {formatShortDate(detail.event.start_date)}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {detail && (
              <Link
                href={`/events/${detail.event.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
              >
                Public Page
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => void loadEventDetail(selectedEventId)}
              disabled={loadingDetail}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              title="Refresh event data"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingDetail ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-white p-2 rounded-2xl border border-slate-200">
          {studioTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setFeedback(null);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === t.id
                  ? "bg-slate-950 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`p-4 rounded-xl border text-sm font-medium flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {feedback.type === "success" && (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {loadingDetail && !detail ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            Loading event configuration...
          </div>
        ) : !detail ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-red-600">
            Could not load this event.
          </div>
        ) : (
          <>
            {/* 1. OVERVIEW & META */}
            {activeTab === "overview" && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await patchEventSection(
                    {
                      section: "overview",
                      title: overviewForm.title,
                      location: overviewForm.location,
                      format: overviewForm.format,
                      status: overviewForm.status,
                      publish_status: overviewForm.publish_status,
                      start_date: overviewForm.start_date,
                      end_date: overviewForm.end_date || null,
                      registration_mode: overviewForm.registration_mode,
                      external_link: overviewForm.external_link,
                      cover_image_url: overviewForm.cover_image_url.trim() || null,
                      image_ref: overviewForm.image_ref,
                      seo_description: overviewForm.seo_description,
                      full_description: overviewForm.full_description,
                      organizer_emails: overviewForm.organizer_emails,
                      faqs: overviewForm.faqs,
                      meta: {
                        is_free: overviewForm.is_free,
                        registration_open: overviewForm.registration_open,
                        requires_approval: overviewForm.requires_approval,
                        capacity: overviewForm.capacity
                          ? Number(overviewForm.capacity)
                          : null,
                      },
                    },
                    "Event overview and settings saved.",
                  );
                }}
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                  <h3 className="text-base font-extrabold text-slate-950 border-b border-slate-100 pb-3">
                    Event Details
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Event Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={overviewForm.title}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            title: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Start Date &amp; Time *
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={overviewForm.start_date}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            start_date: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        End Date &amp; Time
                      </label>
                      <input
                        type="datetime-local"
                        value={overviewForm.end_date}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            end_date: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Location / Venue *
                      </label>
                      <input
                        type="text"
                        required
                        value={overviewForm.location}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            location: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Format
                      </label>
                      <select
                        value={overviewForm.format}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            format: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
                      >
                        <option value="Workshop">Workshop</option>
                        <option value="Conference">Conference</option>
                        <option value="Webinar">Webinar</option>
                        <option value="Networking">Networking</option>
                        <option value="Launch">Launch</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Lifecycle Status
                      </label>
                      <select
                        value={overviewForm.status}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            status: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
                      >
                        <option value="Upcoming">Upcoming</option>
                        <option value="Happening">Happening</option>
                        <option value="Featured">Featured</option>
                        <option value="Past">Past</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Visibility
                      </label>
                      <select
                        value={overviewForm.publish_status}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            publish_status: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
                      >
                        <option value="published">Published (Visible on Site)</option>
                        <option value="draft">Draft (Hidden)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Summary / SEO Description
                    </label>
                    <input
                      type="text"
                      maxLength={320}
                      value={overviewForm.seo_description}
                      onChange={(e) =>
                        setOverviewForm((p) => ({
                          ...p,
                          seo_description: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Description (HTML or plain text)
                    </label>
                    <textarea
                      rows={6}
                      value={overviewForm.full_description}
                      onChange={(e) =>
                        setOverviewForm((p) => ({
                          ...p,
                          full_description: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Event Cover Image
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="url"
                        value={overviewForm.cover_image_url}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            cover_image_url: e.target.value,
                          }))
                        }
                        placeholder="https://... or upload cover banner"
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                      <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0">
                        {uploadingCover ? (
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        ) : (
                          <Upload className="w-4 h-4 text-primary" />
                        )}
                        <span>
                          {uploadingCover ? "Uploading..." : "Upload Cover"}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          disabled={uploadingCover}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              void handleUploadEventImage("event_cover", file);
                            }
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Event Coordinator Notification Emails (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={overviewForm.organizer_emails}
                      onChange={(e) =>
                        setOverviewForm((p) => ({
                          ...p,
                          organizer_emails: e.target.value,
                        }))
                      }
                      placeholder="events@company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>
                </div>

                {/* Registration Meta Settings */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                  <h3 className="text-base font-extrabold text-slate-950 border-b border-slate-100 pb-3">
                    Registration Settings (event_meta_details)
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Registration Handling
                      </label>
                      <select
                        value={overviewForm.registration_mode}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            registration_mode: e.target.value as
                              | "internal"
                              | "external",
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
                      >
                        <option value="internal">
                          Techinika Built-in Ticketing &amp; QR Check-In
                        </option>
                        <option value="external">External Registration URL</option>
                      </select>
                    </div>

                    {overviewForm.registration_mode === "external" ? (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          External Registration Link *
                        </label>
                        <input
                          type="url"
                          required
                          value={overviewForm.external_link}
                          onChange={(e) =>
                            setOverviewForm((p) => ({
                              ...p,
                              external_link: e.target.value,
                            }))
                          }
                          placeholder="https://..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Total Capacity Limit (leave blank for unlimited)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={overviewForm.capacity}
                          onChange={(e) =>
                            setOverviewForm((p) => ({
                              ...p,
                              capacity: e.target.value,
                            }))
                          }
                          placeholder="Unlimited"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-6 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={overviewForm.registration_open}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            registration_open: e.target.checked,
                          }))
                        }
                        className="rounded border-slate-300"
                      />
                      Registration Open
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={overviewForm.is_free}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            is_free: e.target.checked,
                          }))
                        }
                        className="rounded border-slate-300"
                      />
                      Free Event
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={overviewForm.requires_approval}
                        onChange={(e) =>
                          setOverviewForm((p) => ({
                            ...p,
                            requires_approval: e.target.checked,
                          }))
                        }
                        className="rounded border-slate-300"
                      />
                      Require Organizer Approval
                    </label>
                  </div>
                </div>

                {/* FAQs */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-base font-extrabold text-slate-950">
                      Frequently Asked Questions
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setOverviewForm((p) => ({
                          ...p,
                          faqs: [...p.faqs, { question: "", answer: "" }],
                        }))
                      }
                      className="px-3 py-1.5 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add FAQ
                    </button>
                  </div>

                  {overviewForm.faqs.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No FAQs added yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {overviewForm.faqs.map((faq, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={faq.question}
                              onChange={(e) => {
                                const next = [...overviewForm.faqs];
                                next[idx] = {
                                  ...next[idx],
                                  question: e.target.value,
                                };
                                setOverviewForm((p) => ({ ...p, faqs: next }));
                              }}
                              placeholder="Question"
                              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setOverviewForm((p) => ({
                                  ...p,
                                  faqs: p.faqs.filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-1.5 text-slate-400 hover:text-red-600"
                              aria-label="Remove FAQ"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={faq.answer}
                            onChange={(e) => {
                              const next = [...overviewForm.faqs];
                              next[idx] = {
                                ...next[idx],
                                answer: e.target.value,
                              };
                              setOverviewForm((p) => ({ ...p, faqs: next }));
                            }}
                            placeholder="Answer"
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    {confirmDeleteEvent ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleDeleteEvent()}
                          disabled={savingSection}
                          className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                        >
                          Confirm Permanent Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteEvent(false)}
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteEvent(true)}
                        className="px-4 py-2 rounded-xl border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 inline-flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Event
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={savingSection}
                    className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 inline-flex items-center gap-2 disabled:opacity-50"
                  >
                    {savingSection ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Save Event Overview
                  </button>
                </div>
              </form>
            )}

            {/* 2. TICKETS */}
            {activeTab === "tickets" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                  <div className="p-5 flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-950">
                      Ticket Tiers
                    </h3>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {detail.tickets.length} configured
                    </span>
                  </div>
                  {detail.tickets.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No ticket tiers added yet. Create a free or paid tier on
                      the right.
                    </div>
                  ) : (
                    detail.tickets.map((t) => (
                      <div
                        key={t.id}
                        className="p-4 flex items-start justify-between gap-4"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-950">
                              {t.name}
                            </span>
                            <span className="text-xs font-semibold text-primary tabular-nums">
                              {t.price === 0
                                ? "Free"
                                : `${Number(t.price).toLocaleString()} ${t.currency}`}
                            </span>
                            {!t.is_active && (
                              <span className="text-[11px] font-semibold text-slate-500">
                                · Inactive
                              </span>
                            )}
                            {t.is_sold_out && (
                              <span className="text-[11px] font-semibold text-amber-700">
                                · Sold Out
                              </span>
                            )}
                          </div>
                          {t.description && (
                            <p className="text-xs text-slate-600 mt-1">
                              {t.description}
                            </p>
                          )}
                          <p className="text-[11px] text-slate-400 mt-1">
                            Quantity limit: {t.quantity ?? "Unlimited"}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditTicket(t)}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                            title="Edit ticket"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void patchEventSection(
                                {
                                  section: "tickets",
                                  action: "delete",
                                  ticketId: t.id,
                                },
                                "Ticket tier removed.",
                              )
                            }
                            className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                            title="Remove ticket"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const ok = await patchEventSection(
                      {
                        section: "tickets",
                        action: "upsert",
                        ticketId: editingTicketId,
                        name: ticketForm.name,
                        description: ticketForm.description,
                        price: Number(ticketForm.price || 0),
                        currency: ticketForm.currency,
                        quantity: ticketForm.quantity
                          ? Number(ticketForm.quantity)
                          : null,
                        sales_start: ticketForm.sales_start || null,
                        sales_end: ticketForm.sales_end || null,
                        is_active: ticketForm.is_active,
                        is_sold_out: ticketForm.is_sold_out,
                      },
                      editingTicketId
                        ? "Ticket tier updated."
                        : "Ticket tier added.",
                    );
                    if (ok) resetTicketForm();
                  }}
                  className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="text-sm font-extrabold text-slate-950">
                      {editingTicketId ? "Edit Ticket Tier" : "Add Ticket Tier"}
                    </h4>
                    {editingTicketId && (
                      <button
                        type="button"
                        onClick={resetTicketForm}
                        className="text-xs text-slate-500 hover:text-slate-900"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Ticket Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={ticketForm.name}
                      onChange={(e) =>
                        setTicketForm((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="e.g. Early Bird, VIP Pass"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Price
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        required
                        value={ticketForm.price}
                        onChange={(e) =>
                          setTicketForm((p) => ({ ...p, price: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Currency
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        value={ticketForm.currency}
                        onChange={(e) =>
                          setTicketForm((p) => ({
                            ...p,
                            currency: e.target.value.toUpperCase(),
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Quantity Limit (optional)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={ticketForm.quantity}
                      onChange={(e) =>
                        setTicketForm((p) => ({ ...p, quantity: e.target.value }))
                      }
                      placeholder="Unlimited"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={ticketForm.description}
                      onChange={(e) =>
                        setTicketForm((p) => ({
                          ...p,
                          description: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Sales Start
                      </label>
                      <input
                        type="datetime-local"
                        value={ticketForm.sales_start}
                        onChange={(e) =>
                          setTicketForm((p) => ({
                            ...p,
                            sales_start: e.target.value,
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Sales End
                      </label>
                      <input
                        type="datetime-local"
                        value={ticketForm.sales_end}
                        onChange={(e) =>
                          setTicketForm((p) => ({
                            ...p,
                            sales_end: e.target.value,
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={ticketForm.is_active}
                        onChange={(e) =>
                          setTicketForm((p) => ({
                            ...p,
                            is_active: e.target.checked,
                          }))
                        }
                      />
                      Active
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={ticketForm.is_sold_out}
                        onChange={(e) =>
                          setTicketForm((p) => ({
                            ...p,
                            is_sold_out: e.target.checked,
                          }))
                        }
                      />
                      Mark Sold Out
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={savingSection}
                    className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {savingSection && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {editingTicketId ? "Update Ticket" : "Add Ticket"}
                  </button>
                </form>
              </div>
            )}

            {/* 3. SCHEDULE */}
            {activeTab === "schedule" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                  <div className="p-5 flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-950">
                      Event Schedule / Agenda
                    </h3>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {detail.schedule.length} sessions
                    </span>
                  </div>
                  {detail.schedule.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No agenda sessions added yet.
                    </div>
                  ) : (
                    detail.schedule.map((s) => (
                      <div
                        key={s.id}
                        className="p-4 flex items-start justify-between gap-4"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-950">
                            {s.session_title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {new Date(s.session_start).toLocaleString()} –{" "}
                            {new Date(s.session_end).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            {s.location ? ` · ${s.location}` : ""}
                          </p>
                          {s.session_description && (
                            <p className="text-xs text-slate-600 mt-1">
                              {s.session_description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditSchedule(s)}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void patchEventSection(
                                {
                                  section: "schedule",
                                  action: "delete",
                                  scheduleId: s.id,
                                },
                                "Agenda session deleted.",
                              )
                            }
                            className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const ok = await patchEventSection(
                      {
                        section: "schedule",
                        action: "upsert",
                        scheduleId: editingScheduleId,
                        ...scheduleForm,
                      },
                      editingScheduleId ? "Session updated." : "Session added.",
                    );
                    if (ok) resetScheduleForm();
                  }}
                  className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="text-sm font-extrabold text-slate-950">
                      {editingScheduleId ? "Edit Session" : "Add Agenda Session"}
                    </h4>
                    {editingScheduleId && (
                      <button
                        type="button"
                        onClick={resetScheduleForm}
                        className="text-xs text-slate-500 hover:text-slate-900"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Session Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={scheduleForm.session_title}
                      onChange={(e) =>
                        setScheduleForm((p) => ({
                          ...p,
                          session_title: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Start Time *
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={scheduleForm.session_start}
                        onChange={(e) =>
                          setScheduleForm((p) => ({
                            ...p,
                            session_start: e.target.value,
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        End Time *
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={scheduleForm.session_end}
                        onChange={(e) =>
                          setScheduleForm((p) => ({
                            ...p,
                            session_end: e.target.value,
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Room / Stage
                    </label>
                    <input
                      type="text"
                      value={scheduleForm.location}
                      onChange={(e) =>
                        setScheduleForm((p) => ({
                          ...p,
                          location: e.target.value,
                        }))
                      }
                      placeholder="e.g. Main Hall"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={scheduleForm.session_description}
                      onChange={(e) =>
                        setScheduleForm((p) => ({
                          ...p,
                          session_description: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  {detail.speakers.length > 0 && (
                    <div>
                      <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Session Speakers
                      </span>
                      <div className="space-y-1.5 max-h-32 overflow-y-auto">
                        {detail.speakers.map((sp) => {
                          const checked = scheduleForm.speakers.includes(
                            sp.speakerId,
                          );
                          return (
                            <label
                              key={sp.speakerId}
                              className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setScheduleForm((p) => ({
                                    ...p,
                                    speakers: checked
                                      ? p.speakers.filter(
                                          (id) => id !== sp.speakerId,
                                        )
                                      : [...p.speakers, sp.speakerId],
                                  }))
                                }
                              />
                              <span>{sp.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={savingSection}
                    className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {savingSection && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {editingScheduleId ? "Update Session" : "Add Session"}
                  </button>
                </form>
              </div>
            )}

            {/* 4. SPEAKERS */}
            {activeTab === "speakers" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                  <div className="p-5 flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-950">
                      Event Speakers
                    </h3>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {detail.speakers.length} linked
                    </span>
                  </div>
                  {detail.speakers.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No speakers added yet.
                    </div>
                  ) : (
                    detail.speakers.map((sp) => (
                      <div
                        key={sp.linkId}
                        className="p-4 flex items-start justify-between gap-4"
                      >
                        <div className="flex items-start gap-3">
                          <Image
                            src={sp.profile_picture || "/techinika.png"}
                            alt={sp.name}
                            width={40}
                            height={40}
                            unoptimized
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <p className="text-sm font-bold text-slate-950">
                              {sp.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {[sp.title, sp.org_name].filter(Boolean).join(" · ")}
                            </p>
                            {sp.note && (
                              <p className="text-[11px] text-primary mt-0.5">
                                {sp.note}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditSpeaker(sp)}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void patchEventSection(
                                {
                                  section: "speakers",
                                  action: "delete",
                                  speakerId: sp.speakerId,
                                },
                                "Speaker unlinked from event.",
                              )
                            }
                            className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const ok = await patchEventSection(
                      {
                        section: "speakers",
                        action: "upsert",
                        speakerId: editingSpeakerId,
                        ...speakerForm,
                      },
                      editingSpeakerId ? "Speaker updated." : "Speaker added.",
                    );
                    if (ok) resetSpeakerForm();
                  }}
                  className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="text-sm font-extrabold text-slate-950">
                      {editingSpeakerId ? "Edit Speaker" : "Add Speaker"}
                    </h4>
                    {editingSpeakerId && (
                      <button
                        type="button"
                        onClick={resetSpeakerForm}
                        className="text-xs text-slate-500 hover:text-slate-900"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={speakerForm.name}
                      onChange={(e) =>
                        setSpeakerForm((p) => ({ ...p, name: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Role / Title
                      </label>
                      <input
                        type="text"
                        value={speakerForm.title}
                        onChange={(e) =>
                          setSpeakerForm((p) => ({ ...p, title: e.target.value }))
                        }
                        placeholder="CEO"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Organization
                      </label>
                      <input
                        type="text"
                        value={speakerForm.org_name}
                        onChange={(e) =>
                          setSpeakerForm((p) => ({
                            ...p,
                            org_name: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Speaker Photo
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={speakerForm.profile_picture}
                        onChange={(e) =>
                          setSpeakerForm((p) => ({
                            ...p,
                            profile_picture: e.target.value,
                          }))
                        }
                        placeholder="https://..."
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0">
                        {uploadingSpeakerPhoto ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                        ) : (
                          <Upload className="w-3.5 h-3.5 text-primary" />
                        )}
                        <span>
                          {uploadingSpeakerPhoto ? "Uploading..." : "Upload"}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          disabled={uploadingSpeakerPhoto}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              void handleUploadEventImage(
                                "speaker_avatar",
                                file,
                              );
                            }
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Session Role Note
                    </label>
                    <input
                      type="text"
                      value={speakerForm.note}
                      onChange={(e) =>
                        setSpeakerForm((p) => ({ ...p, note: e.target.value }))
                      }
                      placeholder="Keynote Speaker / Moderator"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Bio
                    </label>
                    <textarea
                      rows={3}
                      value={speakerForm.bio}
                      onChange={(e) =>
                        setSpeakerForm((p) => ({ ...p, bio: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingSection}
                    className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {savingSection && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {editingSpeakerId ? "Update Speaker" : "Add Speaker"}
                  </button>
                </form>
              </div>
            )}

            {/* 5. FORM FIELDS */}
            {activeTab === "form_fields" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                  <div className="p-5 flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-950">
                      Custom Registration Form Fields
                    </h3>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {detail.formFields.length} fields
                    </span>
                  </div>
                  {detail.formFields.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      Only default name/email fields are shown. Add custom
                      questions on the right.
                    </div>
                  ) : (
                    detail.formFields.map((f) => (
                      <div
                        key={f.id}
                        className="p-4 flex items-start justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-950">
                              {f.label}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              [{f.field_type}]
                            </span>
                            {f.is_required && (
                              <span className="text-[11px] font-semibold text-primary">
                                Required
                              </span>
                            )}
                            {!f.is_active && (
                              <span className="text-[11px] text-slate-400">
                                Hidden
                              </span>
                            )}
                          </div>
                          {f.options?.length > 0 && (
                            <p className="text-xs text-slate-500 mt-0.5">
                              Options: {f.options.join(", ")}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditField(f)}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void patchEventSection(
                                {
                                  section: "form_fields",
                                  action: "delete",
                                  fieldId: f.id,
                                },
                                "Form field deleted.",
                              )
                            }
                            className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const ok = await patchEventSection(
                      {
                        section: "form_fields",
                        action: "upsert",
                        fieldId: editingFieldId,
                        label: fieldForm.label,
                        field_type: fieldForm.field_type,
                        placeholder: fieldForm.placeholder,
                        options: fieldForm.options,
                        is_required: fieldForm.is_required,
                        is_active: fieldForm.is_active,
                        sort_order: Number(fieldForm.sort_order || 0),
                      },
                      editingFieldId
                        ? "Form field updated."
                        : "Form field added.",
                    );
                    if (ok) resetFieldForm();
                  }}
                  className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="text-sm font-extrabold text-slate-950">
                      {editingFieldId ? "Edit Field" : "Add Form Field"}
                    </h4>
                    {editingFieldId && (
                      <button
                        type="button"
                        onClick={resetFieldForm}
                        className="text-xs text-slate-500 hover:text-slate-900"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Question / Label *
                    </label>
                    <input
                      type="text"
                      required
                      value={fieldForm.label}
                      onChange={(e) =>
                        setFieldForm((p) => ({ ...p, label: e.target.value }))
                      }
                      placeholder="e.g. Company Name, Dietary Needs"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Field Type
                      </label>
                      <select
                        value={fieldForm.field_type}
                        onChange={(e) =>
                          setFieldForm((p) => ({
                            ...p,
                            field_type: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
                      >
                        <option value="text">Text</option>
                        <option value="email">Email</option>
                        <option value="phone">Phone</option>
                        <option value="number">Number</option>
                        <option value="url">URL</option>
                        <option value="date">Date</option>
                        <option value="textarea">Long Text</option>
                        <option value="select">Dropdown Select</option>
                        <option value="radio">Radio Choices</option>
                        <option value="checkbox">Checkbox</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Sort Order
                      </label>
                      <input
                        type="number"
                        value={fieldForm.sort_order}
                        onChange={(e) =>
                          setFieldForm((p) => ({
                            ...p,
                            sort_order: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Placeholder
                    </label>
                    <input
                      type="text"
                      value={fieldForm.placeholder}
                      onChange={(e) =>
                        setFieldForm((p) => ({
                          ...p,
                          placeholder: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  {(fieldForm.field_type === "select" ||
                    fieldForm.field_type === "radio") && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Options (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={fieldForm.options}
                        onChange={(e) =>
                          setFieldForm((p) => ({
                            ...p,
                            options: e.target.value,
                          }))
                        }
                        placeholder="Option A, Option B, Option C"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                      />
                    </div>
                  )}

                  <div className="flex gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={fieldForm.is_required}
                        onChange={(e) =>
                          setFieldForm((p) => ({
                            ...p,
                            is_required: e.target.checked,
                          }))
                        }
                      />
                      Required
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={fieldForm.is_active}
                        onChange={(e) =>
                          setFieldForm((p) => ({
                            ...p,
                            is_active: e.target.checked,
                          }))
                        }
                      />
                      Active
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={savingSection}
                    className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {savingSection && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {editingFieldId ? "Update Field" : "Add Field"}
                  </button>
                </form>
              </div>
            )}

            {/* 6. PARTNERS */}
            {activeTab === "partners" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                  <div className="p-5 flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-950">
                      Event Partners &amp; Sponsors (event_companies)
                    </h3>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {detail.partners.length} linked
                    </span>
                  </div>
                  {detail.partners.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No partner companies linked yet.
                    </div>
                  ) : (
                    detail.partners.map((p) => (
                      <div
                        key={p.id}
                        className="p-4 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-950">
                            {p.company?.name || p.company_id}
                          </p>
                          <p className="text-xs text-slate-500 capitalize">
                            {p.relationship}
                            {p.note ? ` · ${p.note}` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditPartner(p)}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void patchEventSection(
                                {
                                  section: "partners",
                                  action: "delete",
                                  linkId: p.id,
                                },
                                "Partner removed.",
                              )
                            }
                            className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const ok = await patchEventSection(
                      {
                        section: "partners",
                        action: "upsert",
                        linkId: editingPartnerId,
                        ...partnerForm,
                      },
                      editingPartnerId ? "Partner updated." : "Partner linked.",
                    );
                    if (ok) resetPartnerForm();
                  }}
                  className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="text-sm font-extrabold text-slate-950">
                      {editingPartnerId ? "Edit Partner" : "Link Partner Company"}
                    </h4>
                    {editingPartnerId && (
                      <button
                        type="button"
                        onClick={resetPartnerForm}
                        className="text-xs text-slate-500 hover:text-slate-900"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Search Directory Companies
                    </label>
                    <div className="relative mb-2">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={partnerSearch}
                        onChange={(e) => setPartnerSearch(e.target.value)}
                        placeholder="Filter partner companies..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-primary"
                      />
                    </div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Company *
                    </label>
                    <select
                      required
                      value={partnerForm.partnerCompanyId}
                      onChange={(e) =>
                        setPartnerForm((p) => ({
                          ...p,
                          partnerCompanyId: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
                    >
                      <option value="">Select a company...</option>
                      {detail.availablePartners.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Relationship
                    </label>
                    <select
                      value={partnerForm.relationship}
                      onChange={(e) =>
                        setPartnerForm((p) => ({
                          ...p,
                          relationship: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
                    >
                      <option value="partner">Partner</option>
                      <option value="sponsor">Sponsor</option>
                      <option value="co-organizer">Co-Organizer</option>
                      <option value="host">Host</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Note (optional)
                    </label>
                    <input
                      type="text"
                      value={partnerForm.note}
                      onChange={(e) =>
                        setPartnerForm((p) => ({ ...p, note: e.target.value }))
                      }
                      placeholder="e.g. Platinum Sponsor"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingSection}
                    className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {savingSection && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {editingPartnerId ? "Update Partner" : "Link Partner"}
                  </button>
                </form>
              </div>
            )}

            {/* 7. REGISTRATIONS & QR CHECK-IN */}
            {activeTab === "registrations" && (
              <div className="space-y-6">
                {/* Attendance Metrics Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Confirmed
                    </p>
                    <p className="text-2xl font-extrabold text-slate-950 mt-1 tabular-nums">
                      {detail.stats.confirmed}
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Checked In
                    </p>
                    <p className="text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                      {detail.stats.checkedIn}
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Awaiting Arrival
                    </p>
                    <p className="text-2xl font-extrabold text-slate-950 mt-1 tabular-nums">
                      {detail.stats.remaining}
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Pending Action
                    </p>
                    <p className="text-2xl font-extrabold text-amber-700 mt-1 tabular-nums">
                      {detail.stats.pending}
                    </p>
                  </div>
                </div>

                {/* Live QR Scanner + Scan Result */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 space-y-3">
                    <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200">
                      <span className="text-xs font-semibold text-slate-700 inline-flex items-center gap-2">
                        <QrCode className="w-4 h-4 text-primary" />
                        Door Check-In Mode
                      </span>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={autoCheckIn}
                          onChange={(e) => setAutoCheckIn(e.target.checked)}
                        />
                        Auto Check-In on Scan
                      </label>
                    </div>
                    <QrScannerPanel
                      verifying={verifyingQr}
                      onDetect={(val) =>
                        void runTicketVerification(
                          val,
                          autoCheckIn ? "check_in" : "verify",
                        )
                      }
                    />
                  </div>

                  <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                    <h3 className="text-sm font-extrabold text-slate-950 border-b border-slate-100 pb-3">
                      Verification Result
                    </h3>

                    {scanError && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
                      >
                        {scanError}
                      </div>
                    )}

                    {!scanResult ? (
                      <p className="text-xs text-slate-500 py-6 text-center">
                        Scan an attendee QR code or enter a registration ID to
                        verify or check in.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        <div
                          className={`p-4 rounded-xl border text-xs font-semibold flex items-start gap-2.5 ${
                            scanResult.valid
                              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                              : "bg-red-50 border-red-200 text-red-800"
                          }`}
                        >
                          {scanResult.valid ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <p className="font-bold uppercase tracking-wider">
                              {scanResult.verdict.replace(/_/g, " ")}
                            </p>
                            <p className="mt-0.5 font-normal">
                              {scanResult.message}
                            </p>
                          </div>
                        </div>

                        {scanResult.ticket && (
                          <div className="text-xs space-y-2 border-t border-slate-100 pt-3">
                            <p className="font-bold text-sm text-slate-950">
                              {scanResult.ticket.attendeeName}
                            </p>
                            <p className="text-slate-500">
                              {scanResult.ticket.attendeeEmail}
                            </p>
                            <p className="text-slate-700">
                              Tier: <strong>{scanResult.ticket.ticketName}</strong>{" "}
                              ·{" "}
                              {scanResult.ticket.amount > 0
                                ? `${scanResult.ticket.amount.toLocaleString()} ${scanResult.ticket.currency}`
                                : "Free"}
                            </p>
                            {scanResult.ticket.checkedInAt &&
                              scanResult.ticket.checkedInBy && (
                                <p className="text-[11px] text-emerald-700">
                                  Checked in by {scanResult.ticket.checkedInBy}
                                </p>
                              )}

                            <div className="pt-2 flex flex-wrap gap-2">
                              {scanResult.ticket.status === "confirmed" &&
                                !scanResult.ticket.checkedInAt && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void runTicketVerification(
                                        scanResult.ticket!.registrationId,
                                        "check_in",
                                      )
                                    }
                                    disabled={verifyingQr}
                                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                                  >
                                    Check In Now
                                  </button>
                                )}
                              {scanResult.ticket.checkedInAt && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void runTicketVerification(
                                      scanResult.ticket!.registrationId,
                                      "undo_check_in",
                                    )
                                  }
                                  disabled={verifyingQr}
                                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                  Undo Check-In
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Attendee Table */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-extrabold text-slate-950">
                      Registered Attendees
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={regSearch}
                          onChange={(e) => {
                            setRegSearch(e.target.value);
                            setRegPage(1);
                          }}
                          placeholder="Search name, email, ID..."
                          className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs outline-none focus:border-primary"
                        />
                      </div>
                      <select
                        value={regFilter}
                        onChange={(e) => {
                          setRegFilter(e.target.value as typeof regFilter);
                          setRegPage(1);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white outline-none"
                      >
                        <option value="all">All Statuses</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="checked_in">Checked In</option>
                        <option value="pending">Pending Action</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setShowBroadcast((v) => !v)}
                        className="px-3 py-1.5 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {showBroadcast ? "Close Email Panel" : "Email Attendees"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void exportAttendeesCsv()}
                        disabled={exportingCsv || detail.stats.total === 0}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 disabled:opacity-40"
                      >
                        {exportingCsv ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        Export CSV
                      </button>
                    </div>
                  </div>

                  {showBroadcast && (
                    <form
                      onSubmit={handleBroadcastAttendees}
                      className="p-5 bg-slate-50 border-b border-slate-200 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-slate-950">
                          Email Event Attendees (via Comms Worker)
                        </p>
                        <select
                          value={broadcastAudience}
                          onChange={(e) =>
                            setBroadcastAudience(
                              e.target.value as typeof broadcastAudience,
                            )
                          }
                          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold outline-none"
                        >
                          <option value="confirmed">
                            Confirmed Attendees ({detail.stats.confirmed})
                          </option>
                          <option value="checked_in">
                            Checked-In Attendees ({detail.stats.checkedIn})
                          </option>
                          <option value="all_active">
                            All Non-Cancelled ({detail.stats.total})
                          </option>
                        </select>
                      </div>
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={180}
                        value={broadcastSubject}
                        onChange={(e) => setBroadcastSubject(e.target.value)}
                        placeholder="Announcement subject (e.g. Door opens at 9:00 AM)"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-primary"
                      />
                      <textarea
                        rows={4}
                        required
                        minLength={10}
                        maxLength={8000}
                        value={broadcastMessage}
                        onChange={(e) => setBroadcastMessage(e.target.value)}
                        placeholder="Write your schedule reminder, venue note, or follow-up message..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-primary"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowBroadcast(false)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={sendingBroadcast}
                          className="px-4 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center gap-1.5 disabled:opacity-50"
                        >
                          {sendingBroadcast ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          Send Announcement
                        </button>
                      </div>
                    </form>
                  )}

                  {filteredRegistrations.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No matching registrations found.
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-100">
                            <tr>
                              <th className="px-4 py-3 font-semibold">Attendee</th>
                              <th className="px-4 py-3 font-semibold">Ticket</th>
                              <th className="px-4 py-3 font-semibold">Status</th>
                              <th className="px-4 py-3 font-semibold">Check-In</th>
                              <th className="px-4 py-3 font-semibold text-right">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredRegistrations.map((reg) => {
                              const busy = actionBusyId === reg.id;
                              const isCancelling = cancellingRegId === reg.id;
                              return (
                                <tr
                                  key={reg.id}
                                  className="hover:bg-slate-50/70"
                                >
                                  <td className="px-4 py-3">
                                    <p className="font-bold text-slate-900">
                                      {reg.attendeeName}
                                    </p>
                                    <p className="text-slate-500">
                                      {reg.attendeeEmail}
                                      {reg.attendeePhone
                                        ? ` · ${reg.attendeePhone}`
                                        : ""}
                                    </p>
                                    {reg.answers &&
                                      Object.keys(reg.answers).length > 0 && (
                                        <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
                                          {Object.entries(reg.answers)
                                            .filter(
                                              ([, val]) =>
                                                val !== "" &&
                                                val !== null &&
                                                val !== undefined,
                                            )
                                            .map(
                                              ([k, val]) =>
                                                `${k}: ${
                                                  Array.isArray(val)
                                                    ? val.join(", ")
                                                    : String(val)
                                                }`,
                                            )
                                            .join(" · ")}
                                        </p>
                                      )}
                                  </td>
                                  <td className="px-4 py-3">
                                    <p className="font-semibold text-slate-800">
                                      {reg.ticketName}
                                    </p>
                                    <p className="text-slate-500 tabular-nums">
                                      {reg.amount > 0
                                        ? `${reg.amount.toLocaleString()} ${reg.currency}`
                                        : "Free"}
                                    </p>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="font-semibold capitalize text-slate-800">
                                      {reg.status.replace(/_/g, " ")}
                                    </span>
                                    {(reg.approvedBy ||
                                      reg.invoice?.confirmed_by) && (
                                      <p className="text-[11px] text-slate-400 mt-0.5">
                                        by{" "}
                                        {reg.invoice?.confirmed_by ||
                                          reg.approvedBy}
                                      </p>
                                    )}
                                  </td>
                                  <td className="px-4 py-3">
                                    {reg.checkedInAt ? (
                                      <div>
                                        <span className="text-emerald-700 font-semibold">
                                          Checked in{" "}
                                          {new Date(
                                            reg.checkedInAt,
                                          ).toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          })}
                                        </span>
                                        {reg.checkedInBy && (
                                          <p className="text-[11px] text-slate-400">
                                            by {reg.checkedInBy}
                                          </p>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-slate-400">
                                        Not checked in
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    {isCancelling ? (
                                      <div className="space-y-2 text-left max-w-xs ml-auto bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                                        <input
                                          type="text"
                                          value={cancelReason}
                                          onChange={(e) =>
                                            setCancelReason(e.target.value)
                                          }
                                          placeholder="Cancellation reason (optional)"
                                          className="w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs outline-none"
                                        />
                                        <label className="flex items-center gap-1.5 text-[11px] text-slate-700">
                                          <input
                                            type="checkbox"
                                            checked={notifyOnCancel}
                                            onChange={(e) =>
                                              setNotifyOnCancel(
                                                e.target.checked,
                                              )
                                            }
                                          />
                                          Email attendee cancellation notice
                                        </label>
                                        <div className="flex justify-end gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setCancellingRegId(null);
                                              setCancelReason("");
                                            }}
                                            className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px] text-slate-600"
                                          >
                                            Back
                                          </button>
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() =>
                                              void handleRegistrationAction(
                                                reg.id,
                                                "cancel",
                                                {
                                                  reason: cancelReason.trim(),
                                                  notifyAttendee:
                                                    notifyOnCancel,
                                                },
                                              )
                                            }
                                            className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-semibold hover:bg-red-700 disabled:opacity-50"
                                          >
                                            Confirm Cancel
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                                        {reg.status === "pending_approval" && (
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() =>
                                              void handleRegistrationAction(
                                                reg.id,
                                                "approve",
                                              )
                                            }
                                            className="px-2.5 py-1 rounded-lg bg-primary text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
                                          >
                                            Approve
                                          </button>
                                        )}
                                        {reg.status === "pending_payment" &&
                                          reg.invoice && (
                                            <button
                                              type="button"
                                              disabled={busy}
                                              onClick={() =>
                                                void handleRegistrationAction(
                                                  reg.id,
                                                  "confirm_payment",
                                                )
                                              }
                                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50"
                                            >
                                              Confirm MoMo Paid
                                            </button>
                                          )}
                                        {reg.status === "confirmed" &&
                                          !reg.checkedInAt && (
                                            <button
                                              type="button"
                                              disabled={verifyingQr}
                                              onClick={() =>
                                                void runTicketVerification(
                                                  reg.id,
                                                  "check_in",
                                                )
                                              }
                                              className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 inline-flex items-center gap-1"
                                            >
                                              <UserCheck className="w-3 h-3" />
                                              Check In
                                            </button>
                                          )}
                                        {reg.status === "confirmed" &&
                                          reg.checkedInAt && (
                                            <button
                                              type="button"
                                              disabled={verifyingQr}
                                              onClick={() =>
                                                void runTicketVerification(
                                                  reg.id,
                                                  "undo_check_in",
                                                )
                                              }
                                              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50"
                                            >
                                              Undo
                                            </button>
                                          )}
                                        {reg.status !== "cancelled" && (
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => {
                                              setCancellingRegId(reg.id);
                                              setCancelReason("");
                                              setNotifyOnCancel(true);
                                            }}
                                            className="px-2.5 py-1 rounded-lg border border-red-200 text-red-700 font-semibold hover:bg-red-50 disabled:opacity-50"
                                          >
                                            Cancel
                                          </button>
                                        )}
                                      </div>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {detail.registrationsPagination &&
                        detail.registrationsPagination.totalPages > 1 && (
                          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                            <span className="tabular-nums">
                              Page {detail.registrationsPagination.page} of{" "}
                              {detail.registrationsPagination.totalPages} (
                              {detail.registrationsPagination.total} total)
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={
                                  detail.registrationsPagination.page <= 1
                                }
                                onClick={() =>
                                  setRegPage((p) => Math.max(1, p - 1))
                                }
                                className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                                Prev
                              </button>
                              <button
                                type="button"
                                disabled={
                                  detail.registrationsPagination.page >=
                                  detail.registrationsPagination.totalPages
                                }
                                onClick={() =>
                                  setRegPage((p) =>
                                    Math.min(
                                      detail.registrationsPagination!.totalPages,
                                      p + 1,
                                    ),
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1"
                              >
                                Next
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // --- RENDER: EVENTS LIST & CREATE FORM ---
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-950">
            Company Events
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Create events and manage tickets, agenda schedules, speakers,
            registration fields, partners, and QR check-in.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowCreateForm((v) => !v);
            setCreateError(null);
          }}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          {showCreateForm ? "Close Form" : "Create Event"}
        </button>
      </div>

      {showCreateForm && (
        <form
          onSubmit={handleCreateEvent}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5"
        >
          <h3 className="text-base font-extrabold text-slate-950 border-b border-slate-100 pb-3">
            Create New Company Event
          </h3>

          {createError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
            >
              {createError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Event Title *
              </label>
              <input
                type="text"
                required
                value={newEvent.title}
                onChange={(e) =>
                  setNewEvent((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="e.g. Kigali FinTech Founders Mixer"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Start Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                required
                value={newEvent.start_date}
                onChange={(e) =>
                  setNewEvent((p) => ({ ...p, start_date: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                End Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={newEvent.end_date}
                onChange={(e) =>
                  setNewEvent((p) => ({ ...p, end_date: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Venue / City *
              </label>
              <input
                type="text"
                required
                value={newEvent.location}
                onChange={(e) =>
                  setNewEvent((p) => ({ ...p, location: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Format
              </label>
              <select
                value={newEvent.format}
                onChange={(e) =>
                  setNewEvent((p) => ({ ...p, format: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
              >
                <option value="Workshop">Workshop</option>
                <option value="Conference">Conference</option>
                <option value="Webinar">Webinar</option>
                <option value="Networking">Networking</option>
                <option value="Launch">Launch</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Registration Mode
              </label>
              <select
                value={newEvent.registration_mode}
                onChange={(e) =>
                  setNewEvent((p) => ({
                    ...p,
                    registration_mode: e.target.value as "internal" | "external",
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
              >
                <option value="internal">Techinika Registration &amp; Tickets</option>
                <option value="external">External Link</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Visibility
              </label>
              <select
                value={newEvent.publish_status}
                onChange={(e) =>
                  setNewEvent((p) => ({
                    ...p,
                    publish_status: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
              >
                <option value="published">Published Immediately</option>
                <option value="draft">Save as Draft</option>
              </select>
            </div>

            {newEvent.registration_mode === "external" && (
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  External Registration URL *
                </label>
                <input
                  type="url"
                  required
                  value={newEvent.external_link}
                  onChange={(e) =>
                    setNewEvent((p) => ({ ...p, external_link: e.target.value }))
                  }
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                />
              </div>
            )}
          </div>

          {newEvent.registration_mode === "internal" && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <p className="text-xs font-bold text-slate-900">
                Initial Ticket Tier (you can add more tiers after creating)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={newEvent.initialTicketName}
                  onChange={(e) =>
                    setNewEvent((p) => ({
                      ...p,
                      initialTicketName: e.target.value,
                    }))
                  }
                  placeholder="Tier name"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs outline-none"
                />
                <input
                  type="number"
                  min={0}
                  value={newEvent.initialTicketPrice}
                  onChange={(e) =>
                    setNewEvent((p) => ({
                      ...p,
                      initialTicketPrice: e.target.value,
                      is_free: Number(e.target.value || 0) === 0,
                    }))
                  }
                  placeholder="Price"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs outline-none"
                />
                <input
                  type="text"
                  value={newEvent.initialTicketCurrency}
                  onChange={(e) =>
                    setNewEvent((p) => ({
                      ...p,
                      initialTicketCurrency: e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="Currency"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs outline-none"
                />
                <input
                  type="number"
                  min={1}
                  value={newEvent.initialTicketQuantity}
                  onChange={(e) =>
                    setNewEvent((p) => ({
                      ...p,
                      initialTicketQuantity: e.target.value,
                    }))
                  }
                  placeholder="Capacity (blank=unlimited)"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Cover Image URL (optional — you can also upload after creation)
            </label>
            <input
              type="url"
              value={newEvent.cover_image_url}
              onChange={(e) =>
                setNewEvent((p) => ({
                  ...p,
                  cover_image_url: e.target.value,
                }))
              }
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Short Summary
            </label>
            <input
              type="text"
              maxLength={320}
              value={newEvent.seo_description}
              onChange={(e) =>
                setNewEvent((p) => ({ ...p, seo_description: e.target.value }))
              }
              placeholder="One-sentence overview shown on event cards"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Full Event Details
            </label>
            <textarea
              rows={4}
              value={newEvent.full_description}
              onChange={(e) =>
                setNewEvent((p) => ({ ...p, full_description: e.target.value }))
              }
              placeholder="Describe the agenda, audience, and key takeaways..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center gap-2 disabled:opacity-50"
            >
              {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Create Event &amp; Configure Details
            </button>
          </div>
        </form>
      )}

      {listError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
        >
          {listError}
        </div>
      )}

      {loadingList ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          Loading your company events...
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-900">
            No company events yet
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Create your first event to sell tickets, collect custom attendee
            registrations, showcase speakers, and scan QR passes at the door.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-extrabold text-slate-950 truncate">
                    {ev.title}
                  </h3>
                  <span className="text-[11px] font-semibold text-primary">
                    {ev.format}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    · {ev.publish_status === "draft" ? "Draft" : ev.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatShortDate(ev.start_date)}
                  </span>
                  {ev.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {ev.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Users className="w-3.5 h-3.5" />
                    {ev.stats.confirmed} confirmed · {ev.stats.checkedIn} checked
                    in
                    {ev.stats.pending > 0
                      ? ` · ${ev.stats.pending} pending`
                      : ""}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={cloningEventId === ev.id}
                  onClick={() => void handleDuplicateEvent(ev.id)}
                  className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  title="Duplicate event as draft"
                >
                  {cloningEventId === ev.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openStudio(ev.id, "registrations")}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                >
                  <QrCode className="w-3.5 h-3.5 text-primary" />
                  Check-In
                </button>
                <button
                  type="button"
                  onClick={() => openStudio(ev.id, "overview")}
                  className="px-3.5 py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center gap-1.5"
                >
                  <Ticket className="w-3.5 h-3.5" />
                  Manage Event
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
