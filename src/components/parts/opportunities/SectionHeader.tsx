export const SectionHeader: React.FC<{
  title: string;
}> = ({ title }) => (
  <h3 className="text-base font-bold text-slate-950 tracking-tight">
    {title}
  </h3>
);
