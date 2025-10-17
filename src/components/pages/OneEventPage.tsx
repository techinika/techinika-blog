"use client";

import React from "react";

interface EventPageProps {
  event: string;
}

function OneEventPage({ event }: EventPageProps) {
  return (
    <div>
      <p>Event Name: {`${event}`}</p>
    </div>
  );
}

export default OneEventPage;
