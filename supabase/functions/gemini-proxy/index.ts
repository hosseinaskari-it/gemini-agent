// @ts-nocheck

Deno.serve(async (req) => {
  const url = new URL(req.url);
  
  const pathSuffix = url.pathname.split('gemini-proxy')[1] || '';
  const targetUrl = `https://generativelanguage.googleapis.com${pathSuffix}${url.search}`;

  const headers = new Headers(req.headers);
  headers.delete("host");

  const response = await fetch(targetUrl, {
    method: req.method,
    headers: headers,
    body: req.body,
  });

  return new Response(response.body, {
    status: response.status,
    headers: response.headers,
  });
});