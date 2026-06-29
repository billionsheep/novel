import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { formatEnumLabel } from "@/lib/utils";

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{
    id: string;
  }>;
};

const navItems = [
  { href: "", label: "概览" },
  { href: "/bible", label: "设定库" },
  { href: "/planning", label: "章纲" },
  { href: "/drafts", label: "草稿" },
  { href: "/exports", label: "导出" },
];

export default async function ProjectLayout({ children, params }: LayoutProps) {
  const { id } = await params;
  const project = await prisma.novelProject.findUnique({
    where: { id },
  });

  if (!project) {
    notFound();
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <p className="eyebrow">Project Workspace</p>
            <h1 className="page-title" style={{ fontSize: "1.8rem" }}>{project.title}</h1>
            <p className="muted">{project.genre} · {project.targetPlatform}</p>
          </div>
          <span className="pill">{formatEnumLabel(project.status)}</span>
        </div>
        <div className="row" style={{ marginTop: "1rem" }}>
          {navItems.map((item) => (
            <Link key={item.label} className="button secondary" href={`/projects/${id}${item.href}`}>
              {item.label}
            </Link>
          ))}
        </div>
      </section>
      {children}
    </div>
  );
}
