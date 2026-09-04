// lib/templates/dailyDigest.ts
import { escapeHtml } from "@/lib/email";
import { getEnv } from "@/lib/env";

export function buildDailyDigestTemplate({
  articles,
  opportunities,
  events,
  subscriberEmail,
}: any) {
  const listmonkBase = getEnv("LISTMONK_BASE_URL") || "https://newsletter.techinika.com";
  const unsubscribeUrl = `${listmonkBase}/subscription/management`;
  const articleHtml = articles
    .map(
      (a: any) => `
      <div class="card">
        <img src="${a.image}" class="card-image" />
        <div class="card-body">
          <h3 class="card-title">${escapeHtml(a.title)}</h3>
          <p class="card-summary">${escapeHtml(a.summary)}</p>
          <a href="https://techinika.com/${escapeHtml(a.slug)}" class="btn">
            Read Article
          </a>
        </div>
      </div>`
    )
    .join("");

  const opportunitiesHtml = opportunities
    .map(
      (o: any) => `
      <div class="list-item opportunity-item">
        <span class="item-tag tag-opportunity">Opportunity</span>
        <h4>${escapeHtml(o.title)}</h4>
        <p>${escapeHtml(o.seo_description)}</p>
        <a href="https://techinika.com/opportunities/${escapeHtml(o.slug)}">
          View Details →
        </a>
      </div>`
    )
    .join("");

  const eventsHtml = events
    .map(
      (e: any) => `
      <div class="list-item event-item">
        <span class="item-tag tag-event">Event • ${new Date(
          e.start_date
        ).toDateString()}</span>
        <h4>${escapeHtml(e.title)}</h4>
        <a href="https://techinika.com/events/${escapeHtml(e.slug)}">
          Register →
        </a>
      </div>`
    )
    .join("");

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; background:#f9fafb; margin:0; padding:0; }
    .container { max-width:600px; margin:auto; background:aliceblue; border-radius:8px; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.1); }
    .header { background:#3182ce; padding:30px; color:#fff; text-align:center }
    .content { padding:30px }
    .section-title { font-weight:700; color:#3182ce; margin:30px 0 15px; font-size:20px; border-bottom:2px solid #e0e7ff; padding-bottom:8px; }
    .card { border:1px solid #e2e8f0; border-radius:12px; margin-bottom:20px }
    .card-image { width:100%; height:200px; object-fit:cover; border-top-left-radius:12px; border-top-right-radius:12px; }
    .card-body { padding:20px }

    .btn { background:#fff; color:#3182ce; padding:10px 16px; border-radius:6px; text-decoration:none; border:1px solid #3182ce; font-weight:600; }

    .footer { background: #3182ce; padding:20px; text-align:center; font-size:12px; color:#fff; }
    .list-item {
  padding: 15px 0;
  border-bottom: 1px solid #e5e7eb;
}

.list-item:last-child {
  border-bottom: none;
}

.list-item h4 {
  margin: 6px 0;
  font-size: 15px;
  color: #0f172a;
}

.list-item p {
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #475569;
}

.list-item a {
  font-size: 13px;
  font-weight: 600;
  color: #3182ce;
  text-decoration: none;
}

.opportunity-item {
  border-left-color: #38a169;
  background-color: #f0fdf4;
}

.event-item {
  border-left-color: #d97706;
  background-color: #fff7ed;
  padding: 12px;
}

.item-tag {
  display: inline-block;
  font-size: 10px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 4px;
  margin-bottom: 6px;
}

.tag-opportunity {
  background-color: #dcfce7;
  color: #166534;
}

.tag-event {
  background-color: #ffedd5;
  color: #9a3412;
}
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Techinika Daily Digest</h1>
      <p>Your daily updates on tech news, opportunities, and community events in Rwanda and Beyond.</p>
    </div>

    <div class="content">
      <div class="section-title">Latest Articles</div>
      ${articleHtml}

      <div class="section-title">New Opportunities</div>
      ${opportunitiesHtml}

      <div class="section-title">Upcoming Events</div>
      ${eventsHtml}
    </div>

    <div class="footer">
        <p>&copy; 2026 Techinika. All rights reserved.</p>
        <p>You received this because you are subscribed to Techinika Updates.</p>
        <p><a href="${unsubscribeUrl}" style="color: #94a3b8;">Unsubscribe</a></p>
    </div>
  </div>
</body>
</html>`;
}
