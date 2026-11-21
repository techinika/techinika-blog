import React from "react";

export const TextAreaGroup: React.FC<{
  label: string;
  id: string;
  required?: boolean;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
}> = ({
  label,
  id,
  required = false,
  value,
  onChange,
  placeholder,
  maxLength,
  rows = 5,
}) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-semibold text-slate-700 mb-1.5"
    >
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <textarea
      id={id}
      rows={rows}
      required={required}
      {...(value !== undefined ? { value } : {})}
      {...(onChange ? { onChange } : {})}
      placeholder={placeholder}
      maxLength={maxLength}
      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors text-sm resize-y"
    />
  </div>
);
