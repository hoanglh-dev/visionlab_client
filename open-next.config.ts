import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/**
 * Website chủ yếu là static + SSR, không dùng ISR/revalidate.
 * Vì vậy dùng incremental cache đọc từ static assets, không cần R2/D1/Queue.
 */
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
