import SubscribePage from "@/components/pages/subscription/SubscribePage";
import React from "react";

export const revalidate = 86400;

function page() {
  return (
    <div>
      <SubscribePage />
    </div>
  );
}

export default page;
