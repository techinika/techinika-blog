export const InfoCard: React.FC<{
  icon: React.ElementType;
  title: string;
  text: string;
  color: string;
}> = ({ icon: Icon, title, text, color }) => (
  <div className="p-4 bg-gray-50 rounded-lg shadow-sm">
    <Icon className={`w-8 h-8 mb-3 ${color}`} />
    <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600 text-sm">{text}</p>
  </div>
);
