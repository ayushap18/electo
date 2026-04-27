// @ts-check

const DRIVE_FILES_ENDPOINT = 'https://www.googleapis.com/drive/v3/files';

/**
 * Lists approved official-research documents from a configured Google Drive folder.
 * @param {{folderId?: string, apiKey?: string, timeoutMs?: number}} options Options.
 * @returns {Promise<{demo: boolean, files: Array<{id: string, name: string, mimeType: string, webViewLink?: string}>, error?: string, message?: string}>} Drive files or demo guidance.
 */
export async function listResearchFiles({ folderId = process.env.GOOGLE_DRIVE_FOLDER_ID, apiKey = process.env.GOOGLE_DRIVE_API_KEY, timeoutMs = 7000 } = {}) {
  if (!folderId || !apiKey) {
    return {
      demo: true,
      files: [],
      message: 'Set GOOGLE_DRIVE_API_KEY and GOOGLE_DRIVE_FOLDER_ID to list an approved research folder of source snapshots and official documents.'
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const query = new URLSearchParams({
      key: apiKey,
      q: `'${folderId.replaceAll("'", '')}' in parents and trashed=false`,
      fields: 'files(id,name,mimeType,webViewLink)',
      pageSize: '50'
    });
    const response = await fetch(`${DRIVE_FILES_ENDPOINT}?${query.toString()}`, { signal: controller.signal });
    if (!response.ok) return { demo: false, files: [], error: `Google Drive request failed with ${response.status}.` };
    const data = await response.json();
    return { demo: false, files: Array.isArray(data.files) ? data.files : [] };
  } catch (error) {
    return { demo: false, files: [], error: error instanceof Error ? error.message : 'Google Drive request failed.' };
  } finally {
    clearTimeout(timer);
  }
}
