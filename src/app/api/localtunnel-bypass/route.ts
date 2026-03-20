export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { NextRequest, NextResponse } from 'next/server';
/**
 * API Route to bypass localtunnel's 'friendly reminder' page.
 * 
 * Localtunnel displays a splash page to prevent abuse. This can be bypassed by
 * setting a 'bypass-tunnel-reminder' header or cookie. Since standard 
 * browser links (like those in emails) cannot set headers, this route
 * returns a small HTML page that performs a client-side fetch with the 
 * required header to set the cookie, then redirects to the final target.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const target = searchParams.get('target') || '/';
  const v4 = searchParams.get('ipv4') || '';
  const v6 = searchParams.get('ipv6') || '';
  // Return a simple HTML page that performs a fetch with the bypass header
  // and then redirects to the target page.
  const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Securing Connection...</title>
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
            display: flex; 
            flex-direction: column;
            align-items: center; 
            justify-content: center; 
            height: 100vh; 
            margin: 0; 
            background: #f8faff; 
            color: #1e293b;
            text-align: center;
            padding: 20px;
          }
          .loader { 
            border: 4px solid #f3f3f3; 
            border-top: 4px solid #4f46e5; 
            border-radius: 50%; 
            width: 40px; 
            height: 40px; 
            animation: spin 1s linear infinite; 
            margin-bottom: 20px;
          }
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
          h1 { font-size: 1.25rem; font-weight: 600; margin: 0; }
          p { font-size: 0.875rem; color: #64748b; margin-top: 8px; }
          .hint { 
            margin-top: 20px; 
            padding: 15px; 
            background: #fef3c7; 
            border: 1px solid #f59e0b; 
            border-radius: 12px; 
            color: #92400e; 
            font-size: 0.875rem;
            max-width: 300px;
          }
          .manual-link { 
            margin-top: 30px; 
            font-size: 0.875rem; 
            color: #4f46e5; 
            text-decoration: none; 
            font-weight: 500; 
            padding: 10px 20px;
            border: 1px solid #4f46e5;
            border-radius: 8px;
            transition: all 0.2s;
          }
          .manual-link:hover {
            background: #4f46e5;
            color: white;
          }
        </style>
      </head>
      <body>
        <div class="loader"></div>
        <h1>Establishing Tunnel Connection...</h1>
        <p>Your request is being securely routed through localtunnel.</p>
        <div class="hint">
          <strong>If you are stuck on a "Tunnel Password" screen:</strong><br><br>
          1. Enter the password provided in your email.<br>
          2. If you don't have the email, click the link below on the server machine.<br><br>
          <a href="https://loca.lt/mytunnelpassword" target="_blank" style="color: #4f46e5; font-size: 12px; font-weight: bold;">Find password automatically</a>
        </div>
        <p id="status">Applying security bypass...</p>
        <a href="${target}" class="manual-link">Click here if not redirected</a>
    <script>
          // Standard bypass cookies
          const cookieOptions = "; path=/; max-age=31536000; SameSite=Lax";
          const secureFlag = window.location.protocol === 'https:' ? "; Secure" : "";
          document.cookie = "bypass-tunnel-reminder=any" + cookieOptions + secureFlag;
          document.cookie = "bypass-tunnel-reminder=true" + cookieOptions + secureFlag;
          // Fallback redirect
          const fallbackTimeout = setTimeout(() => {
            window.location.href = "${target}" + window.location.hash;
          }, 5000);
          // Attempt to establish bypass state via headers
          Promise.all([
            fetch('/', { headers: { 'bypass-tunnel-reminder': 'true' } }).catch(() => {}),
            fetch(window.location.origin, { headers: { 'bypass-tunnel-reminder': 'true' } }).catch(() => {})
          ]).finally(() => {
            // Short delay to ensure cookies are processed
            setTimeout(() => {
              window.location.href = "${target}" + window.location.hash;
            }, 500);
          });
        </script>
      </body>
    </html>
  `;
  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html' },
  });
}
