import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleFormEndpoint } from './lib/endpointHandler';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await handleFormEndpoint('quotation', req, res);
}
