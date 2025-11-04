"use client";

import { AgendaItem, Speaker } from "@/types/event";
import { Clock, Mic, Calendar } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";

export const AgendaSection: React.FC<{
  agenda: AgendaItem[];
  speakers: Speaker[];
}> = ({ agenda, speakers }) => {
  // Helper: get speaker objects by ID array
  const getSpeakers = (ids: string[]) =>
    ids.map((id) => speakers.find((s) => s.id === id)).filter(Boolean);

  // Helper: format time nicely
  const formatTime = (time: string) => {
    const date = new Date(time);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Group agenda items by date
  const agendaByDate = agenda.reduce(
    (acc: Record<string, AgendaItem[]>, item) => {
      const date = new Date(item.session_start).toISOString().split("T")[0];
      if (!acc[date]) acc[date] = [];
      acc[date].push(item);
      return acc;
    },
    {}
  );

  const dates = Object.keys(agendaByDate).sort();

  if (!agenda || agenda.length === 0) {
    return (
      <p className="text-center text-gray-600 py-8">
        No sessions available yet. Please check back soon.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-gray-900 flex items-center mb-6 border-b pb-3">
        <Clock className="w-6 h-6 mr-3 text-primary" /> Full Agenda
      </h2>

      <Tabs defaultValue={dates[0]} className="w-full">
        <TabsList className="flex flex-wrap justify-center gap-2 mb-6">
          {dates.map((date) => (
            <TabsTrigger
              key={date}
              value={date}
              className="px-4 py-2 text-sm font-medium"
            >
              <Calendar className="w-4 h-4 mr-2 inline-block" />
              {new Date(date).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </TabsTrigger>
          ))}
        </TabsList>

        {dates.map((date) => (
          <TabsContent key={date} value={date}>
            <ol className="relative border-l border-gray-200 ml-4">
              {agendaByDate[date]
                .sort(
                  (a, b) =>
                    new Date(a.session_start).getTime() -
                    new Date(b.session_start).getTime()
                )
                .map((item, index) => {
                  const sessionSpeakers = getSpeakers(item.speakers);

                  return (
                    <li key={item.id ?? index} className="mb-10 ml-8">
                      {/* Timeline Dot */}
                      <span className="absolute flex items-center justify-center w-5 h-5 bg-teal-100 rounded-full -left-2.5 ring-4 ring-white">
                        <span className="w-2 h-2 bg-teal-600 rounded-full"></span>
                      </span>

                      {/* Agenda Card */}
                      <div className="p-5 bg-white rounded-lg shadow-md hover:shadow-lg transition duration-200 border border-gray-100">
                        <time className="block text-sm font-semibold text-teal-600">
                          {formatTime(item.session_start)} –{" "}
                          {formatTime(item.session_end)}
                        </time>

                        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mt-1">
                          {item.session_title}
                        </h3>

                        {item.session_description && (
                          <p className="text-gray-600 mt-1 text-sm">
                            {item.session_description}
                          </p>
                        )}

                        {/* Speakers */}
                        {sessionSpeakers.length > 0 ? (
                          <div className="mt-3 flex flex-wrap items-center text-sm text-gray-700">
                            <Mic className="w-4 h-4 mr-1.5 text-gray-500" />
                            {sessionSpeakers.map((sp, i) => (
                              <span key={sp?.id ?? i} className="mr-2">
                                <span className="font-medium">{sp?.name}</span>
                                {sp?.title ? `, ${sp.title}` : ""}
                                {i < sessionSpeakers.length - 1 && ","}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm italic text-gray-500 mt-2">
                            Break / Networking / Panel Discussion
                          </p>
                        )}

                        {item.location && (
                          <p className="text-sm text-gray-500 mt-2">
                            📍 {item.location}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
            </ol>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};
