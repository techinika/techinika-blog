import { AgendaItem, Speaker } from "@/types/event";
import { Clock, Mic } from "lucide-react";

export const AgendaSection: React.FC<{
  agenda: AgendaItem[];
  speakers: Speaker[];
}> = ({ agenda, speakers }) => {
  const getSpeaker = (id: string | null) => speakers.find((s) => s.id === id);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 flex items-center mb-6 border-b pb-2">
        <Clock className="w-6 h-6 mr-3 text-primary" /> Full Agenda
      </h2>

      <ol className="relative border-l border-gray-200 ml-4">
        {agenda.map((item, index) => {
          const speaker = getSpeaker(item?.speaker_id);
          return (
            <li key={index} className="mb-8 ml-8">
              <span className="absolute flex items-center justify-center w-5 h-5 bg-blue-100 rounded-full -left-2.5 ring-4 ring-white">
                <span className="w-2 h-2 bg-primary rounded-full"></span>
              </span>
              <div className="p-4 bg-white rounded-lg shadow-md hover:shadow-lg transition duration-200">
                <time className="mb-1 text-sm font-semibold leading-none text-primary">
                  {item.time}
                </time>
                <h3 className="text-xl font-semibold text-gray-900 mt-1">
                  {item.title}
                </h3>
                {speaker ? (
                  <p className="text-sm text-gray-600 flex items-center mt-2">
                    <Mic className="w-4 h-4 mr-1.5 text-gray-500" />
                    <span className="font-medium text-gray-700">
                      {speaker.name}
                    </span>
                    , {speaker.title}
                  </p>
                ) : (
                  <p className="text-sm italic text-gray-500 mt-2">
                    Break/Networking/Panel Session
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
