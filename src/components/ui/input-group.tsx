export const InputGroup: React.FC<{
  label: string;
  type: string;
  id: string;
  required?: boolean;
}> = ({ label, type, id, required = false }) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-gray-700 mb-1"
    >
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input
      type={type}
      id={id}
      required={required}
      className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-primary focus:border-primary"
    />
  </div>
);
