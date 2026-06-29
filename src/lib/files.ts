import { mkdir, writeFile } from "fs/promises";
import path from "path";

import { sanitizeFileSegment } from "./utils";

export const dataRoot = path.join(process.cwd(), "data");
export const exportRoot = path.join(dataRoot, "exports");
export const runRoot = path.join(dataRoot, "runs");

export async function ensureBaseDirectories() {
  await Promise.all([
    mkdir(dataRoot, { recursive: true }),
    mkdir(exportRoot, { recursive: true }),
    mkdir(runRoot, { recursive: true }),
  ]);
}

export async function ensureProjectExportDirectory(projectKey: string) {
  const projectDir = path.join(exportRoot, sanitizeFileSegment(projectKey));
  await mkdir(projectDir, { recursive: true });
  return projectDir;
}

export async function ensureRunDirectory(jobId: string) {
  const jobDir = path.join(runRoot, sanitizeFileSegment(jobId));
  await mkdir(jobDir, { recursive: true });
  return jobDir;
}

export async function writeRunArtifact(jobId: string, fileName: string, content: string) {
  const jobDir = await ensureRunDirectory(jobId);
  const fullPath = path.join(jobDir, fileName);
  await writeFile(fullPath, content, "utf8");
  return fullPath;
}

export async function writeExportArtifact(projectKey: string, fileName: string, content: string) {
  const projectDir = await ensureProjectExportDirectory(projectKey);
  const fullPath = path.join(projectDir, fileName);
  await writeFile(fullPath, content, "utf8");
  return fullPath;
}
