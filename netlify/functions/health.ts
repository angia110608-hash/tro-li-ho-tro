export default async function handler(): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return new Response(
    JSON.stringify({
      ok: true,
      hasApiKey: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}

export const config = {
  path: '/api/health',
};
