"use client";

import Loading from "@/app/loading";
import { generateSlug } from "@/lib/utils";
import { getCategories } from "@/supabase/crud/GET/category";
import { Category } from "@/types/article";
import React, { useState, useRef, useEffect } from "react";

export default function SubmitPage() {
  const CLOUDINARY_URL =
    "https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload";
  const UPLOAD_PRESET = "YOUR_UNSIGNED_PRESET";

  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    category_id: "",
    author_name: "",
    sources: ["", ""],
    content: ``,
  });

  const [images, setImages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const editorRef: any = useRef(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML === "") {
      // We keep it truly empty to trigger the CSS placeholder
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

  const execCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current.focus();
  };

  const applyLeadClass = () => {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    let parent = range.commonAncestorContainer;
    while (parent && parent.nodeName !== "P" && parent !== editorRef.current) {
      parent = parent.parentNode;
    }

    if (parent && parent.nodeName === "P") {
      if (parent.classList.contains("lead")) {
        parent.className = "";
      } else {
        parent.className =
          "lead text-xl font-medium text-slate-700 mb-6 border-l-4 border-blue-600 pl-4 py-1 bg-blue-50/30";
      }
    } else {
      execCommand("formatBlock", "p");
      setTimeout(() => applyLeadClass(), 10);
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    setIsUploading(true);
    const uploadedUrls = [...images];

    for (const file of files) {
      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", UPLOAD_PRESET);

      try {
        const res = await fetch(CLOUDINARY_URL, { method: "POST", body: data });
        const result = await res.json();
        if (result.secure_url) {
          uploadedUrls.push(result.secure_url);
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

    if (
      !contentHtml ||
      contentHtml === "<p><br></p>" ||
      contentHtml.length < 20
    ) {
      alert("Please enter some content for the article.");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      title: formData.title,
      summary: formData.summary,
      category_id: formData.category_id,
      author_name: formData.author_name,
      sources: formData.sources,
      featured_images: images,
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

      // Reset form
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

      {/* HEADER */}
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
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
                <input
                  required
                  className="w-full px-10 pt-10 pb-2 bg-transparent text-4xl font-black focus:outline-none placeholder:text-slate-200"
                  placeholder="Enter a captivating title..."
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
                <div className="bg-slate-50 border-b border-slate-200 p-3 flex flex-wrap gap-1 sticky top-[73px] z-10">
                  <button
                    type="button"
                    onClick={applyLeadClass}
                    className="px-4 py-1.5 hover:bg-white hover:shadow-sm rounded-lg font-black text-blue-600 text-xs border border-blue-100 transition-all"
                  >
                    LEAD PARA
                  </button>
                  <div className="w-px h-6 bg-slate-300 mx-2 self-center" />

                  <button
                    type="button"
                    onClick={() => execCommand("bold")}
                    className="p-2 hover:bg-white hover:shadow-sm rounded-lg w-10 font-bold transition-all"
                    title="Bold"
                  >
                    B
                  </button>
                  <button
                    type="button"
                    onClick={() => execCommand("italic")}
                    className="p-2 hover:bg-white hover:shadow-sm rounded-lg w-10 italic transition-all"
                    title="Italic"
                  >
                    I
                  </button>

                  <div className="w-px h-6 bg-slate-300 mx-2 self-center" />

                  <button
                    type="button"
                    onClick={() => execCommand("insertUnorderedList")}
                    className="p-2 hover:bg-white hover:shadow-sm rounded-lg w-10 transition-all"
                    title="Bullet List"
                  >
                    •≡
                  </button>
                  <button
                    type="button"
                    onClick={() => execCommand("insertOrderedList")}
                    className="p-2 hover:bg-white hover:shadow-sm rounded-lg w-10 transition-all"
                    title="Numbered List"
                  >
                    1≡
                  </button>
                  <button
                    type="button"
                    onClick={() => execCommand("justifyLeft")}
                    className="p-2 hover:bg-white hover:shadow-sm rounded-lg w-10 transition-all"
                    title="Justify Left"
                  >
                    ≡
                  </button>

                  <div className="w-px h-6 bg-slate-300 mx-2 self-center" />

                  <button
                    type="button"
                    onClick={() => execCommand("formatBlock", "<p>")}
                    className="px-3 py-1 hover:bg-white hover:shadow-sm rounded-lg font-bold transition-all text-sm"
                    title="Paragraph"
                  >
                    P
                  </button>
                  <button
                    type="button"
                    onClick={() => execCommand("formatBlock", "<h2>")}
                    className="px-3 py-1 hover:bg-white hover:shadow-sm rounded-lg font-bold transition-all text-sm"
                    title="Heading 2"
                  >
                    H2
                  </button>
                  <button
                    type="button"
                    onClick={() => execCommand("formatBlock", "<h3>")}
                    className="px-3 py-1 hover:bg-white hover:shadow-sm rounded-lg font-bold transition-all text-sm"
                    title="Heading 3"
                  >
                    H3
                  </button>
                  <button
                    type="button"
                    onClick={() => execCommand("formatBlock", "<blockquote>")}
                    className="px-3 py-1 hover:bg-white hover:shadow-sm rounded-lg italic transition-all text-xs"
                    title="Blockquote"
                  >
                    Quote
                  </button>
                </div>

                <div
                  ref={editorRef}
                  contentEditable
                  data-placeholder="Start writing your story here... Use the Lead Para button for your introduction."
                  className="min-h-[600px] px-10 pb-20 focus:outline-none prose prose-slate prose-lg max-w-none my-5 prose-headings:font-black prose-p:leading-relaxed"
                />
              </div>

              {/* Sources Section */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center font-black">
                    2
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900">
                      Verification Sources
                    </h3>
                    <p className="text-sm text-slate-500">
                      Links to original data or research.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {formData.sources.map((src, idx) => (
                    <input
                      key={idx}
                      required
                      type="url"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder={`Source Link ${idx + 1}`}
                      value={src}
                      onChange={(e) => {
                        const newSources = [...formData.sources];
                        newSources[idx] = e.target.value;
                        setFormData({ ...formData, sources: newSources });
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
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
                        <img
                          src={url}
                          alt=""
                          className="w-full h-full object-cover"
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
                    rows="3"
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
          </form>
        </main>
      )}
    </div>
  );
}
