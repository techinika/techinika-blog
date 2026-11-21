import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { parseSafeDate, safeFormatDate } from "@/lib/utils";
import { AgendaItem, Speaker } from "@/types/event";
import { Clock, Mic, Calendar, MapPin } from "lucide-react";

export const AgendaSection: React.FC<{
  agenda: AgendaItem[];
  speakers: Speaker[];
}> = ({ agenda, speakers }) => {
  if (!agenda || agenda.length === 0) {
    return null;
  }

  const getSpeakers = (ids: string[] | undefined) =>
    (ids ?? [])
      .map((id) => speakers.find((s) => s.id === id))
      .filter(Boolean);

  const formatSessionTime = (time: string) => {
    const date = parseSafeDate(time);
    if (!date) return "TBA";
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const agendaByDate = agenda.reduce(
    (acc: Record<string, AgendaItem[]>, item) => {
      const start = parseSafeDate(item.session_start);
      if (!start) return acc;
      const year = start.getFullYear();
      const month = String(start.getMonth() + 1).padStart(2, "0");
      const day = String(start.getDate()).padStart(2, "0");
      const dateKey = `${year}-${month}-${day}`;
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(item);
      return acc;
    },
    {},
  );

  const dates = Object.keys(agendaByDate).sort();

  if (dates.length === 0) return null;

  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight flex items-center gap-2.5">
        <Clock className="w-5 h-5 text-primary" /> Event Agenda
      </h2>

      <Tabs defaultValue={dates[0]} className="w-full">
        {dates.length > 1 && (
          <TabsList className="flex flex-wrap justify-start gap-2 mb-6 bg-white p-1.5 rounded-xl border border-slate-200/80 w-fit h-auto">
            {dates.map((date) => (
              <TabsTrigger
                key={date}
                value={date}
                className="px-4 py-2 text-sm font-semibold rounded-lg data-[state=active]:bg-slate-950 data-[state=active]:text-white"
              >
                <Calendar className="w-4 h-4 mr-2 inline-block" />
                {safeFormatDate(date, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </TabsTrigger>
            ))}
          </TabsList>
        )}

        {dates.map((date) => {
          const sortedSessions = [...agendaByDate[date]].sort((a, b) => {
            const aTime = parseSafeDate(a.session_start)?.getTime() ?? 0;
            const bTime = parseSafeDate(b.session_start)?.getTime() ?? 0;
            return aTime - bTime;
          });

          return (
            <TabsContent key={date} value={date}>
              <ol className="space-y-4">
                {sortedSessions.map((item, index) => {
                  const sessionSpeakers = getSpeakers(item.speakers);

                  return (
                    <li
                      key={item.id ?? index}
                      className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs"
                    >
                      <time className="inline-block text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                        {formatSessionTime(item.session_start)} –{" "}
                        {formatSessionTime(item.session_end)}
                      </time>

                      <h3 className="text-lg font-bold text-slate-950 mt-1.5">
                        {item.session_title}
                      </h3>

                      {item.session_description && (
                        <p className="text-slate-600 mt-1.5 text-sm leading-relaxed">
                          {item.session_description}
                        </p>
                      )}

                      {sessionSpeakers.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-700">
                          <Mic className="w-3.5 h-3.5 text-primary shrink-0" />
                          {sessionSpeakers.map((sp, i) => (
                            <span key={sp?.id ?? i}>
                              <span className="font-semibold">{sp?.name}</span>
                              {sp?.title ? `, ${sp.title}` : ""}
                              {i < sessionSpeakers.length - 1 ? " · " : ""}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.location && (
                        <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {item.location}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </TabsContent>
          );
        })}
      </Tabs>
    </section>
  );
};
