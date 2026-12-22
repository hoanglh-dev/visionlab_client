import { NextApiRequest, NextApiResponse } from 'next';
import axiosInstance from "./customize-axios";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { q } = req.query;

  if (!q || typeof q !== 'string') {
    return res.status(400).json({ message: 'Search query is required' });
  }

  try {
    const response = await axiosInstance.get(`/Search?keyword=${encodeURIComponent(q)}`);
    return res.status(200).json(response.data);
  } catch (error) {
    console.error('Search error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}