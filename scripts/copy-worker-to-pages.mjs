import { copyFile, mkdir } from "node:fs/promises";

const BUILD_DIR = ".open-next";
const SOURCE = `${BUILD_DIR}/worker.js`;
const TARGET = `${BUILD_DIR}/_worker.js`;

try {
  await mkdir(BUILD_DIR, { recursive: true });
  await copyFile(SOURCE, TARGET);
  console.log(`✓ Copied ${SOURCE} -> ${TARGET} (Cloudflare Pages \`_worker.js\``);
} catch (error) {
  console.error("Failed to create Cloudflare Pages _worker.js:", error);
  process.exit(1);
}