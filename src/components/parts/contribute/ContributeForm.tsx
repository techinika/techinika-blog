"use client";

import React from "react";
import Image from "next/image";
import { Category } from "@/types/article";

interface Props {
  categories: Category[];
  formData: {
    title: string;
    summary: string;
    category_id: string;
    author_name: string;
    sources: string[];
    content: string;
  };
  setFormData: React.Dispatch<
    React.SetStateAction<{
      title: string;
      summary: string;
      category_id: string;
      author_name: string;
      sources: string[];
      content: string;
    }>
  >;
  images: string[];
  setImages: React.Dispatch<React.SetStateAction<string[]>>;
  isUploading: boolean;
  handleImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function ContributeForm({
  categories,
  formData,
  setFormData,
  images,
  setImages,
  isUploading,
  handleImageUpload,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-black text-slate-900">Media</h3>
          <span
            className={`text-[10px] font-black px-2 py-0.5 rounded-full ${images.length >= 1 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
          >
            {images.length >= 1 ? "READY" : "IMAGE REQUIRED"}
          </span>
        </div>

        <div className="space-y-4">
          <label
            className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${isUploading ? "bg-blue-50 border-blue-300" : "border-slate-200 hover:border-blue-400 hover:bg-slate-50"}`}
          >
            <div className="flex flex-col items-center justify-center">
              {isUploading ? (
                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <svg
                    className="w-6 h-6 text-slate-400 mb-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  <p className="text-[10px] text-slate-500 font-black uppercase">
                    Add Images
                  </p>
                </>
              )}
            </div>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
              disabled={isUploading}
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            {images.map((url, i) => (
              <div
                key={i}
                className="aspect-square rounded-lg bg-slate-100 overflow-hidden relative group"
              >
                <Image
                  src={url}
                  alt="Uploaded preview"
                  fill
                  sizes="(max-width: 768px) 50vw, 300px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setImages(images.filter((_, idx) => idx !== i))
                  }
                  className="absolute inset-0 bg-red-600/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-black text-slate-900 border-b border-slate-100 pb-3">
          Settings
        </h3>

        <div>
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
            Category
          </label>
          <select
            required
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={formData.category_id}
            onChange={(e) =>
              setFormData({ ...formData, category_id: e.target.value })
            }
          >
            <option value="">Select Topic</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
            Summary
          </label>
          <textarea
            required
            rows={4}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
            placeholder="Short description for the feed..."
            value={formData.summary}
            onChange={(e) =>
              setFormData({ ...formData, summary: e.target.value })
            }
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
            Author
          </label>
          <input
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="Author name"
            value={formData.author_name}
            onChange={(e) =>
              setFormData({ ...formData, author_name: e.target.value })
            }
          />
        </div>
      </div>
    </div>
  );
}
