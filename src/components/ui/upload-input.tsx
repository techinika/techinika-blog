import { FileCheck2, Trash2, Upload } from "lucide-react";

export const FileUploadInput: React.FC<{
  label: string;
  id: string;
  onChange: (file: File) => void;
  fileName?: string;
  onRemove?: () => void;
}> = ({ label, id, onChange, fileName, onRemove }) => (
  <div className="flex items-center justify-between p-3.5 border border-slate-200 rounded-xl bg-white hover:border-slate-300 transition-colors">
    {fileName ? (
      <div className="flex items-center w-full gap-2 min-w-0">
        <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0" />
        <span className="truncate text-sm font-medium text-slate-800">
          {fileName}
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="ml-auto text-red-600 hover:text-red-700 transition-colors flex items-center text-xs font-semibold shrink-0"
        >
          <Trash2 className="w-3.5 h-3.5 mr-1" />
          Remove
        </button>
      </div>
    ) : (
      <label
        htmlFor={id}
        className="cursor-pointer flex items-center w-full gap-2.5 text-sm"
      >
        <Upload className="w-4 h-4 text-primary shrink-0" />
        <span className="font-medium text-slate-700 hover:text-primary transition-colors">
          {label}
        </span>
        <input
          id={id}
          type="file"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onChange(file);
            e.target.value = "";
          }}
          accept=".pdf,.doc,.docx"
        />
      </label>
    )}
  </div>
);
