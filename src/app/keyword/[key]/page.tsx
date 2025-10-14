import SearchPage from "@/components/pages/SearchPage";
import React from "react";

async function page({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;

  return (
    <div>
      <SearchPage keyword={key} />
    </div>
  );
}

export default page;
