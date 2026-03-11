import type { MediaDraft } from "../vault/types";

export async function filesToMediaDrafts(fileList: FileList | File[]) {
  const files = Array.from(fileList);
  const payloads: MediaDraft[] = [];

  for (const file of files) {
    const buffer = await file.arrayBuffer();
    payloads.push({
      name: file.name,
      mimeType: file.type,
      data: Array.from(new Uint8Array(buffer)),
    });
  }

  return payloads;
}
