export const SectionHeader: React.FC<{
  title: string;
}> = ({ title }) => (
  <div className="flex items-center text-xl font-semibold text-gray-800 mt-4 mb-2">
    {title}
  </div>
);
