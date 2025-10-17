import OneEventPage from "@/components/pages/OneEventPage";
import React from "react";

async function page({ params }: { params: Promise<{ event: string }> }) {
  const { event } = await params;
  return (
    <div>
      <OneEventPage event={event} />
    </div>
  );
}

export default page;
