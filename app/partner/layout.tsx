import PartnerShell from "./partner-shell";

export const metadata = { title: "Partner portal · JACS" };

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  return <PartnerShell>{children}</PartnerShell>;
}
