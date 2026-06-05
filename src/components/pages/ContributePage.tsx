"use client";

import Loading from "@/app/loading";
import { generateSlug } from "@/lib/utils";
import { getCategories } from "@/supabase/crud/GET/category";
import { Category } from "@/types/article";
import React, { useState, useRef, useEffect } from "react";
import RichTextEditor from "@/components/parts/contribute/RichTextEditor";
import ContributeForm from "@/components/parts/contribute/ContributeForm";

export default function SubmitPage() {
  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    category_id: "",
    author_name: "",
    sources: ["", ""],
    content: ``,
  });

  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const editorRef: any = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML === "") {
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    const fetchData = async () => {
      try {
        const [categories] = await Promise.all([getCategories()]);
        setCategories(categories ?? []);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError("Failed to load content.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    setIsUploading(true);

    const uploadedUrls = [...images];

    for (const file of files) {
      const data = new FormData();
      data.append("file", file);

      try {
        const res = await fetch("/api/upload/article-image", {
          method: "POST",
          body: data,
        });

        const result = await res.json();

        if (result.url) {
          uploadedUrls.push(result.url);
        }
      } catch (err) {
        console.error("Upload failed", err);
      }
    }

    setImages(uploadedUrls);
    setIsUploading(false);
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    const contentHtml = editorRef.current.innerHTML;

    if (images.length < 1) {
      alert("Please upload at least one image.");
      return;
    }

    if (formData.sources.some((s) => !s.trim())) {
      alert("Please provide both source links.");
      return;
    }

    const textContent = editorRef.current?.innerText.trim();

    if (!textContent || textContent.length < 20) {
      alert("Please write a longer article.");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      title: formData.title,
      summary: formData.summary,
      category_id: formData.category_id,
      author_name: formData.author_name,
      sources: JSON.stringify(formData.sources),
      featured_images: JSON.stringify(images),
      content: contentHtml,
      slug: generateSlug(formData.title),
    };

    try {
      const response = await fetch("/api/contribute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Submission failed");
      }

      setStatus("success");

      setFormData({
        title: "",
        summary: "",
        category_id: "",
        author_name: "",
        sources: ["", ""],
        content: ``,
      });

      setImages([]);

      if (editorRef.current) {
        editorRef.current.innerHTML = "";
      }
    } catch (error) {
      console.error("Submission error:", error);
      setStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <Loading />;

  return (
    <div className="min-h-screen bg-slate-50">
      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #cbd5e1;
          cursor: text;
        }
      `}</style>

      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-black text-slate-900 tracking-tight hidden sm:block">
              TECHINIKA <span className="text-blue-600">EDITOR</span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col items-end mr-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Media Progress
              </span>
              <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${images.length >= 5 ? "bg-green-500" : "bg-blue-500"}`}
                  style={{
                    width: `${Math.min(100, (images.length / 5) * 100)}%`,
                  }}
                ></div>
              </div>
            </div>
            <button
              form="editor-form"
              type="submit"
              disabled={isSubmitting || images.length === 0}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2 rounded-full font-bold text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2"
            >
              {isSubmitting ? "Saving..." : "Publish Draft"}
            </button>
          </div>
        </div>
      </header>

      {status === "success" ? (
        <div className="max-w-2xl mx-auto py-20 px-4 text-center">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4">
            Article Submitted!
          </h2>
          <p className="text-slate-600 mb-8">
            Your content has been saved as a draft for review.
          </p>
          <button className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold">
            Return Home
          </button>
        </div>
      ) : (
        <main className="max-w-7xl mx-auto py-8 px-4">
          <form
            id="editor-form"
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-4 gap-8"
          >
            <div className="lg:col-span-3 space-y-6">
              <RichTextEditor
                formData={formData}
                setFormData={setFormData}
                editorRef={editorRef}
              />
            </div>

            <ContributeForm
              categories={categories}
              formData={formData}
              setFormData={setFormData}
              images={images}
              setImages={setImages}
              isUploading={isUploading}
              handleImageUpload={handleImageUpload}
            />
          </form>
        </main>
      )}
    </div>
  );
}
