"use client";

export default function Loading() {
  // const word = "Techinika";
  // const letters = word.split("");

  return (
    // <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-900">
    //   <h1 className="text-6xl sm:text-7xl font-extrabold flex">
    //     {letters.map((letter, index) => (
    //       <span
    //         key={index}
    //         className="text-primary inline-block opacity-0 animate-wavy-text"
    //         style={{
    //           animationDelay: `${index * 0.08}s`,
    //         }}
    //       >
    //         {letter}
    //       </span>
    //     ))}
    //   </h1>
    //   <p className="mt-6 text-xl font-semibold text-gray-700 tracking-widest">
    //     L O A D I N G
    //   </p>
    // </div>
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-pulse flex flex-col items-center">
        <div className="w-12 h-12 bg-blue-200 rounded-full mb-4"></div>
        <div className="h-4 w-32 bg-gray-200 rounded"></div>
      </div>
    </div>
  );
}
