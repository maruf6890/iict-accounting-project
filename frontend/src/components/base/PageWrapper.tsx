export default function PageWrapper({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-1 py-4  flex-col gap-4">
    {children}
  </div>;
}