import OneTechPage from "@/components/pages/OneTechPage";
import React from "react";

async function page({ params }: { params: Promise<{ tech: string }> }) {
  const { tech } = await params;
  return (
    <div>
      <OneTechPage tech={tech} />
    </div>
  );
}

export default page;
