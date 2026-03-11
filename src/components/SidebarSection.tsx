import type { PropsWithChildren, ReactNode } from "react";

interface SidebarSectionProps extends PropsWithChildren {
  title: string;
  action?: ReactNode;
}

export function SidebarSection({ title, action, children }: SidebarSectionProps) {
  return (
    <section className="sidebar-section">
      <div className="sidebar-section__header">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
