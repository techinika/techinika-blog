import Link from "next/link";
import { Play } from "lucide-react";
import { featuredVideo } from "@/content/articles";
import { Card, CardContent } from "../ui/card";
import { Separator } from "../ui/separator";

export function WeeklyVideoCard() {
  return (
    <Card className="flex flex-col md:flex-row shadow-lg hover:shadow-xl transition-shadow duration-300">
      <div className="w-full md:w-1/2 relative aspect-video rounded-l-lg overflow-hidden">
        <iframe
          className="absolute inset-0 w-full h-full"
          src={featuredVideo.url}
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>
      <CardContent className="w-full md:w-1/2 p-6 flex flex-col justify-center">
        <h2 className="text-xl font-bold mb-2">Weekly Featured Video</h2>
        <h3 className="text-2xl font-semibold mb-3">{featuredVideo.title}</h3>
        <p className="text-gray-600 mb-4 text-sm">
          {featuredVideo.description}
        </p>
        <Separator className="my-4" />
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium">
          {featuredVideo.learnMore.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="flex items-center text-primary hover:underline transition-colors"
            >
              <Play className="h-3 w-3 mr-1" />
              {item.title}
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
