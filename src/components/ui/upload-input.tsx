import { BookOpen, Trash2, Upload } from "lucide-react";

export const FileUploadInput: React.FC<{
  label: string;
  id: string;
  onChange: (file: File) => void;
  fileName?: string;
  onRemove?: () => void;
}> = ({ label, id, onChange, fileName, onRemove }) => (
  <div className="flex items-center justify-between p-3 border border-gray-300 rounded-lg bg-white">
    {fileName ? (
      <div className="flex items-center w-full">
        <BookOpen className="w-5 h-5 text-green-500 mr-2" />
        <span className="truncate font-medium text-gray-700">{fileName}</span>
        <button
          type="button"
          onClick={onRemove}
          className="ml-auto text-red-500 hover:text-red-700 transition flex items-center text-sm"
        >
          <Trash2 className="w-4 h-4 mr-1" />
          Remove
        </button>
      </div>
    ) : (
      <label htmlFor={id} className="cursor-pointer flex items-center w-full">
        <Upload className="w-5 h-5 text-primary mr-3" />
        <span className="font-medium text-gray-700 hover:text-primary transition">
          {label}
        </span>
        <input
          id={id}
          type="file"
          className="hidden"
          onChange={(e) => e.target.files && onChange(e.target.files[0])}
          accept=".pdf,.doc,.docx"
        />
      </label>
    )}
  </div>
);
