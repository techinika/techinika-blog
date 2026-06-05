"use client";

import React from "react";

interface FormDataType {
  title: string;
  summary: string;
  category_id: string;
  author_name: string;
  sources: string[];
  content: string;
}

interface Props {
  formData: FormDataType;
  setFormData: React.Dispatch<React.SetStateAction<FormDataType>>;
  editorRef: any;
}

export default function RichTextEditor({
  formData,
  setFormData,
  editorRef,
}: Props) {
  const execCommand = (command: string, value: any = null) => {
    document.execCommand(command, false, value);
    editorRef.current.focus();
  };

  const applyLeadClass = () => {
    const selection: any = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    let parent = range.commonAncestorContainer;
    while (
      parent &&
      parent.nodeName !== "P" &&
      parent !== editorRef.current
    ) {
      parent = parent.parentNode;
    }

    if (parent && parent.nodeName === "P") {
      if (parent?.classList.contains("lead")) {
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

  return (
    <>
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
          {formData.sources.map((src: string, idx: number) => (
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
    </>
  );
}
