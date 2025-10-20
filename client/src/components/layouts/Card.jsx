import React from "react";

export const Card = ({title, caption}) => {
  return (
    <button
      className={`group relative w-full md:w-[420px] overflow-hidden rounded-2xl border border-neutral-200 p-8 text-left shadow-sm transition-transform hover:-translate-y-1 `}
    >
      <div className="lg:text-5xl text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-neutral-400 to-neutral-300 group-hover:text-blue-300 transition-colors">
        {title}
      </div>
      <div className={`mt-2 text-neutral-300 lg:text-lg text-sm`} >
        {caption}
      </div>
    </button>
  );
};
