import { ensureBaseDirectories } from "../lib/files";
import { runWorkerLoop } from "../modules/generation/worker";

async function main() {
  await ensureBaseDirectories();
  await runWorkerLoop();
}

main().catch((error) => {
  console.error("[worker] 启动失败", error);
  process.exit(1);
});
