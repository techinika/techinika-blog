export const TextAreaGroup: React.FC<{
  label: string;
  id: string;
  required?: boolean;
}> = ({ label, id, required = false }) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-gray-700 mb-1"
    >
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <textarea
      id={id}
      rows={6}
      required={required}
      className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-primary focus:border-primary resize-none"
    ></textarea>
  </div>
);
