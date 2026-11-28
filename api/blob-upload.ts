import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { authUser } from './_lib/auth.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const auth = authUser(req);
  if (!auth || auth.role !== 'teacher') return res.status(403).json({ error: 'Teachers only' });

  const body = req.body as HandleUploadBody;
  try {
    const jsonResponse = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [
          'video/mp4',
          'video/webm',
          'video/quicktime',
          'application/pdf',
          'image/jpeg',
          'image/png',
          'image/webp',
        ],
        maximumSizeInBytes: 500 * 1024 * 1024, // 500 MB per file
        addRandomSuffix: true,
        tokenPayload: JSON.stringify({ tid: auth.tid, uid: auth.uid }),
      }),
      onUploadCompleted: async () => {
        // no-op: the client saves the lesson record after upload
      },
    });
    res.status(200).json(jsonResponse);
  } catch (e: any) {
    res.status(400).json({ error: String(e?.message || e) });
  }
}
