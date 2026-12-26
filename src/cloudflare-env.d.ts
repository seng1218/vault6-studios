import type { PrismaD1 } from "@prisma/adapter-d1";
import type { Writer } from "./lib/describe";

/** The database, picture storage and details writer named in wrangler.jsonc. Each can be missing on a misconfigured deploy. */
declare global {
  interface CloudflareEnv {
    DB?: ConstructorParameters<typeof PrismaD1>[0];
    AI?: Writer;
    R2_BUCKET?: {
      get(key: string): Promise<{ body: ReadableStream; writeHttpMetadata(headers: Headers): void } | null>;
      put(key: string, value: ArrayBuffer, options: { httpMetadata: { contentType: string } }): Promise<unknown>;
    };
  }
}
