import "server-only";

import fs from "node:fs/promises";
import path from "node:path";

const queues = new Map<string, Promise<unknown>>();

/** Serializes all operations on the same absolute file path within this process. */
function enqueue<T>(key: string, task: () => Promise<T>): Promise<T> {
  const prev = queues.get(key) ?? Promise.resolve();
  const settled = prev.then(task, task);
  queues.set(
    key,
    settled.catch(() => {}),
  );
  return settled;
}

export async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(filePath, "utf8")) as T;
  } catch (err) {
    if (err instanceof Error && "code" in err && err.code === "ENOENT") {
      return fallback;
    }
    // Corrupt file: preserve it for forensics, fall back rather than crash.
    await fs.rename(filePath, `${filePath}.corrupt-${Date.now()}`).catch(() => {});
    return fallback;
  }
}

async function atomicWrite(filePath: string, data: string): Promise<void> {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tmp = path.join(dir, `.${path.basename(filePath)}.${process.pid}.${Date.now()}.tmp`);
  await fs.writeFile(tmp, data, "utf8");
  await fs.rename(tmp, filePath);
}

/** Read-modify-write, serialized per file path, with atomic write-then-rename. */
export async function updateJsonFile<T>(
  filePath: string,
  mutate: (current: T) => T | Promise<T>,
  fallback: T,
): Promise<T> {
  return enqueue(path.resolve(filePath), async () => {
    const current = await readJsonFile<T>(filePath, fallback);
    const next = await mutate(current);
    await atomicWrite(filePath, JSON.stringify(next, null, 2));
    return next;
  });
}
