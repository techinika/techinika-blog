import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

import {
  checkRateLimit,
  clearRateLimitStoreForTests,
  getClientIp,
} from "@/lib/rate-limit";
import {
  detectMobileNetwork,
  normalizeRwandaPhone,
  timingSafeEqualStrings,
} from "@/lib/payment-providers";
import { escapeHtml } from "@/lib/email";
import {
  signEventAccessToken,
  verifyEventAccessToken,
} from "@/lib/event-tokens";
import {
  getArticleEffectiveDate,
  isCompanyDiscontinued,
  sortArticlesByPublishedDate,
} from "@/lib/utils";
import {
  doesEmailMatchWebsiteDomain,
  extractEmailDomain,
  extractWebsiteDomain,
  isCorporateEmailDomain,
  maskEmail,
  normalizeEmailList,
} from "@/lib/company-auth";
import { formatOrdinal, getFestiveOccasion } from "@/lib/festive";
import { resolveEventStatus } from "@/lib/event-status";
import {
  extractWorkerSummaryHtml,
  hasValidAiSummary,
} from "@/lib/ai-summary-utils";
import { blocksToHtml } from "@/lib/blocksParser";
import {
  commentSchema,
  contactSchema,
  eventSchema,
  opportunitySchema,
} from "@/lib/schemas";

describe("rate-limit", () => {
  beforeEach(() => {
    clearRateLimitStoreForTests();
  });

  it("extracts client IP prioritizing cf-connecting-ip, x-real-ip, and x-forwarded-for", () => {
    const req1 = new Request("https://example.com", {
      headers: {
        "cf-connecting-ip": "203.0.113.10",
        "x-forwarded-for": "198.51.100.1",
      },
    });
    assert.equal(getClientIp(req1), "203.0.113.10");

    const req2 = new Request("https://example.com", {
      headers: {
        "x-forwarded-for": "198.51.100.2, 10.0.0.1",
      },
    });
    assert.equal(getClientIp(req2), "198.51.100.2");
  });

  it("blocks requests over the burst threshold and resets after window expires", () => {
    const req = new Request("https://example.com", {
      headers: { "x-real-ip": "192.0.2.55" },
    });

    const t0 = 1_700_000_000_000;
    const first = checkRateLimit(req, { bucket: "test", limit: 2, windowMs: 60_000 }, t0);
    const second = checkRateLimit(req, { bucket: "test", limit: 2, windowMs: 60_000 }, t0 + 100);
    const blocked = checkRateLimit(req, { bucket: "test", limit: 2, windowMs: 60_000 }, t0 + 200);

    assert.equal(first.allowed, true);
    assert.equal(first.remaining, 1);
    assert.equal(second.allowed, true);
    assert.equal(second.remaining, 0);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 59);

    const recovered = checkRateLimit(
      req,
      { bucket: "test", limit: 2, windowMs: 60_000 },
      t0 + 61_000,
    );
    assert.equal(recovered.allowed, true);
  });

  it("isolates limits across different buckets for the same IP", () => {
    const req = new Request("https://example.com", {
      headers: { "x-real-ip": "192.0.2.77" },
    });
    const t0 = 1_700_000_000_000;

    checkRateLimit(req, { bucket: "newsletter", limit: 1, windowMs: 60_000 }, t0);
    const blockedNewsletter = checkRateLimit(
      req,
      { bucket: "newsletter", limit: 1, windowMs: 60_000 },
      t0 + 50,
    );
    const allowedApply = checkRateLimit(
      req,
      { bucket: "apply", limit: 1, windowMs: 60_000 },
      t0 + 50,
    );

    assert.equal(blockedNewsletter.allowed, false);
    assert.equal(allowedApply.allowed, true);
  });
});

describe("payment-providers", () => {
  it("normalizes valid Rwandan mobile wallet numbers and detects network", () => {
    assert.equal(normalizeRwandaPhone("+250 788 123 456"), "0788123456");
    assert.equal(normalizeRwandaPhone("791234567"), "0791234567");
    assert.equal(normalizeRwandaPhone("0722123456"), "0722123456");
    assert.equal(normalizeRwandaPhone("0730000001"), "0730000001");
    assert.equal(normalizeRwandaPhone("12345"), null);

    assert.equal(detectMobileNetwork("0788123456"), "mtn_momo");
    assert.equal(detectMobileNetwork("0722123456"), "airtel_money");
  });

  it("compares equal and unequal strings consistently", () => {
    assert.equal(timingSafeEqualStrings("secret-abc", "secret-abc"), true);
    assert.equal(timingSafeEqualStrings("secret-abc", "secret-abd"), false);
    assert.equal(timingSafeEqualStrings("secret-abc", "short"), false);
  });
});

describe("email escaping", () => {
  it("escapes HTML special characters cleanly", () => {
    assert.equal(
      escapeHtml(`<script>alert("xss' & 1")</script>`),
      "&lt;script&gt;alert(&quot;xss&#039; &amp; 1&quot;)&lt;/script&gt;",
    );
  });
});

describe("event-tokens", () => {
  it("signs and verifies registration/invoice access tokens and rejects wrong scope or id", async () => {
    process.env.EVENT_TOKEN_SECRET = "unit-test-event-secret-key";

    const regId = "11111111-1111-4111-8111-111111111111";
    const otherId = "22222222-2222-4222-8222-222222222222";
    const token = await signEventAccessToken("registration", regId);

    assert.equal(await verifyEventAccessToken("registration", regId, token), true);
    assert.equal(await verifyEventAccessToken("invoice", regId, token), false);
    assert.equal(await verifyEventAccessToken("registration", otherId, token), false);
    assert.equal(await verifyEventAccessToken("registration", regId, `${token}tamper`), false);
  });
});

describe("company status & article date helpers", () => {
  it("treats companies as active by default and discontinued only when is_active is false", () => {
    assert.equal(isCompanyDiscontinued({ is_active: true }), false);
    assert.equal(isCompanyDiscontinued({ is_active: null }), false);
    assert.equal(isCompanyDiscontinued({}), false);
    assert.equal(isCompanyDiscontinued({ is_active: false }), true);
  });

  it("uses published_at first and falls back to created_at without using updated_at for ordering", () => {
    assert.equal(
      getArticleEffectiveDate({
        published_at: "2026-02-10T10:00:00Z",
        created_at: "2026-01-01T10:00:00Z",
      }),
      "2026-02-10T10:00:00Z",
    );
    assert.equal(
      getArticleEffectiveDate({
        published_at: null,
        created_at: "2026-01-01T10:00:00Z",
      }),
      "2026-01-01T10:00:00Z",
    );

    const sorted = sortArticlesByPublishedDate([
      {
        id: "old-but-recently-edited",
        published_at: "2025-01-01T00:00:00Z",
        created_at: "2025-01-01T00:00:00Z",
        updated_at: "2026-11-28T00:00:00Z",
      },
      {
        id: "no-published-at-newer-created",
        published_at: null,
        created_at: "2026-05-01T00:00:00Z",
        updated_at: "2026-05-01T00:00:00Z",
      },
      {
        id: "newest-published",
        published_at: "2026-09-01T00:00:00Z",
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
      },
    ]);

    assert.deepEqual(
      sorted.map((a) => a.id),
      ["newest-published", "no-published-at-newer-created", "old-but-recently-edited"],
    );
  });
});

describe("company ownership verification helpers", () => {
  it("extracts email and website domains accurately", () => {
    assert.equal(extractEmailDomain("Founder@AcmeRwanda.rw"), "acmerwanda.rw");
    assert.equal(extractEmailDomain("not-an-email"), null);
    assert.equal(extractWebsiteDomain("https://www.acmerwanda.rw/about"), "acmerwanda.rw");
    assert.equal(extractWebsiteDomain("http://127.0.0.1:3000"), null);
  });

  it("blocks free webmail domains from auto-claiming websites and allows matching corporate domains", () => {
    assert.equal(isCorporateEmailDomain("gmail.com"), false);
    assert.equal(isCorporateEmailDomain("acmerwanda.rw"), true);
    assert.equal(
      doesEmailMatchWebsiteDomain("ceo@acmerwanda.rw", "https://www.acmerwanda.rw"),
      true,
    );
    assert.equal(
      doesEmailMatchWebsiteDomain("team@sub.acmerwanda.rw", "https://acmerwanda.rw"),
      true,
    );
    assert.equal(
      doesEmailMatchWebsiteDomain("user@gmail.com", "https://gmail.com"),
      false,
    );
  });

  it("masks emails and deduplicates normalized team email lists", () => {
    assert.equal(maskEmail("songa@techinika.com"), "so***@techinika.com");
    assert.deepEqual(
      normalizeEmailList("A@Company.com, invalid-email\nb@company.com; a@company.com"),
      ["a@company.com", "b@company.com"],
    );
  });
});

describe("automatic festive & anniversary calendar", () => {
  it("formats ordinals accurately for multi-year anniversaries", () => {
    assert.equal(formatOrdinal(1), "1st");
    assert.equal(formatOrdinal(2), "2nd");
    assert.equal(formatOrdinal(3), "3rd");
    assert.equal(formatOrdinal(11), "11th");
    assert.equal(formatOrdinal(21), "21st");
  });

  it("detects festive lead-up, Christmas, New Year Eve, and New Year automatically", () => {
    const leadup = getFestiveOccasion(new Date("2026-12-16T10:00:00Z"));
    assert.equal(leadup?.id, "festive-leadup");
    assert.equal(leadup?.animation, "sparkles");
    assert.match(leadup?.noticeSubtitle ?? "", /9 days until Christmas/);

    const christmas = getFestiveOccasion(new Date("2026-12-25T10:00:00Z"));
    assert.equal(christmas?.id, "christmas");
    assert.equal(christmas?.animation, "snow");

    const nye = getFestiveOccasion(new Date("2026-12-31T10:00:00Z"));
    assert.equal(nye?.id, "new-year-eve");
    assert.match(nye?.noticeTitle ?? "", /2027/);

    const newYear = getFestiveOccasion(new Date("2027-01-01T10:00:00Z"));
    assert.equal(newYear?.id, "new-year");
    assert.equal(newYear?.animation, "fireworks");
    assert.match(newYear?.noticeTitle ?? "", /2027/);
  });

  it("celebrates Techinika News launch anniversary on August 31 every year since 2025", () => {
    const aug29 = getFestiveOccasion(new Date("2026-08-29T10:00:00Z"));
    assert.equal(aug29?.id, "anniversary-leadup");

    const firstAnniversary = getFestiveOccasion(new Date("2026-08-31T10:00:00Z"));
    assert.equal(firstAnniversary?.id, "anniversary");
    assert.equal(firstAnniversary?.animation, "confetti");
    assert.match(firstAnniversary?.noticeTitle ?? "", /1st Anniversary/);

    const thirdAnniversary = getFestiveOccasion(new Date("2028-08-31T10:00:00Z"));
    assert.equal(thirdAnniversary?.id, "anniversary");
    assert.match(thirdAnniversary?.noticeTitle ?? "", /3rd Anniversary/);

    const regularDay = getFestiveOccasion(new Date("2026-05-14T10:00:00Z"));
    assert.equal(regularDay, null);
  });
});

describe("automatic event status calculation", () => {
  it("returns Upcoming before start_date, Happening during event window, and Past after end_date", () => {
    const start = "2026-12-20T09:00:00Z";
    const end = "2026-12-20T17:00:00Z";

    assert.equal(
      resolveEventStatus(start, end, "Upcoming", new Date("2026-12-19T12:00:00Z")),
      "Upcoming",
    );
    assert.equal(
      resolveEventStatus(start, end, "Upcoming", new Date("2026-12-20T12:00:00Z")),
      "Happening",
    );
    assert.equal(
      resolveEventStatus(start, end, "Happening", new Date("2026-12-21T08:00:00Z")),
      "Past",
    );
  });

  it("handles missing end_date by treating event as Happening through end of start day", () => {
    const start = "2026-12-20T10:00:00Z";
    assert.equal(
      resolveEventStatus(start, null, "Upcoming", new Date("2026-12-20T14:00:00Z")),
      "Happening",
    );
    assert.equal(
      resolveEventStatus(start, null, "Happening", new Date("2026-12-21T10:00:00Z")),
      "Past",
    );
  });
});

describe("ai summary helpers", () => {
  it("rejects empty, null-like, and empty-HTML summaries", () => {
    assert.equal(hasValidAiSummary(null), false);
    assert.equal(hasValidAiSummary(""), false);
    assert.equal(hasValidAiSummary("   "), false);
    assert.equal(hasValidAiSummary("null"), false);
    assert.equal(hasValidAiSummary("undefined"), false);
    assert.equal(hasValidAiSummary("<p></p>"), false);
    assert.equal(hasValidAiSummary("<p>&nbsp;</p>"), false);
    assert.equal(hasValidAiSummary("<p>Key takeaway here.</p>"), true);
    assert.equal(hasValidAiSummary("Plain text takeaway."), true);
  });

  it("extracts HTML, strips markdown fences, reads nested data, and converts plain text", () => {
    assert.equal(
      extractWorkerSummaryHtml({ html: "```html\n<ul><li>Point 1</li></ul>\n```" }),
      "<ul><li>Point 1</li></ul>",
    );
    assert.equal(
      extractWorkerSummaryHtml({ data: { summary: "First line.\n\nSecond line." } }),
      "<p>First line.</p>\n<p>Second line.</p>",
    );
    assert.equal(extractWorkerSummaryHtml({ html: "<p>   </p>" }), null);
    assert.equal(extractWorkerSummaryHtml(null), null);
  });
});

describe("blocksToHtml", () => {
  it("renders paragraphs, headings, and lists while escaping HTML", () => {
    const html = blocksToHtml([
      { type: "heading", level: 2, content: "Overview" },
      { type: "paragraph", content: "Hello <script>x</script>" },
      {
        type: "list",
        content: { ordered: false, items: ["Item <b>1</b>", "Item 2"] },
      },
      {
        type: "list",
        content: JSON.stringify({ ordered: true, items: ["First", "Second"] }),
      },
    ]);

    assert.ok(html.includes("<h2>Overview</h2>"));
    assert.ok(html.includes("<p>Hello &lt;script&gt;x&lt;/script&gt;</p>"));
    assert.ok(html.includes("<ul><li>Item &lt;b&gt;1&lt;/b&gt;</li><li>Item 2</li></ul>"));
    assert.ok(html.includes("<ol><li>First</li><li>Second</li></ol>"));
  });
});

describe("request validation schemas", () => {
  it("accepts valid payloads and rejects malformed inputs", () => {
    assert.equal(
      contactSchema.safeParse({
        name: "Aline",
        email: "aline@example.com",
        message: "Hello from Kigali, checking in!",
      }).success,
      true,
    );
    assert.equal(
      contactSchema.safeParse({ name: "", email: "bad", message: "short" }).success,
      false,
    );

    assert.equal(
      commentSchema.safeParse({
        article_id: "11111111-1111-4111-8111-111111111111",
        user_id: "22222222-2222-4222-8222-222222222222",
        message: "Great reporting!",
      }).success,
      true,
    );
    assert.equal(
      commentSchema.safeParse({
        article_id: "not-a-uuid",
        user_id: "22222222-2222-4222-8222-222222222222",
        message: "",
      }).success,
      false,
    );

    assert.equal(
      opportunitySchema.safeParse({
        title: "Frontend Engineer",
        organization: "Techinika",
        location: "Kigali",
        type: "job",
        description: "Build fast editorial tools.",
      }).success,
      true,
    );
    assert.equal(
      eventSchema.safeParse({
        title: "Tech Meetup",
        description: "Evening talks.",
        location: "Kigali",
        start_date: "2026-12-28T16:00:00Z",
        organizer_name: "Techinika",
        organizer_email: "events@techinika.com",
      }).success,
      true,
    );
  });
});
