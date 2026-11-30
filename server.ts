import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const KAKAO_SESSION_COOKIE = 'azurenex_kakao_session';
const KAKAO_STATE_COOKIE = 'azurenex_kakao_state';

const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface KakaoSessionPayload {
  id: string;
  name: string;
  avatarUrl?: string;
  provider: 'kakao';
  exp: number;
}

function getAppBaseUrl(): string {
  const raw = process.env.APP_URL || `http://localhost:${PORT}`;
  return raw.replace(/\/+$/, '');
}

function signPayload(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyPayload<T>(token: string): T | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encoded)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return null;
    }
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as T & { exp?: number };
    if (decoded.exp && Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());

  app.get('/api/auth/kakao/status', (_req, res) => {
    const clientId = process.env.KAKAO_CLIENT_ID;
    const baseUrl = getAppBaseUrl();
    res.json({
      configured: Boolean(clientId && clientId.trim().length > 0),
      callbackUrl: `${baseUrl}/auth/kakao/callback`,
    });
  });

  app.get('/api/auth/kakao/url', (_req, res) => {
    const clientId = process.env.KAKAO_CLIENT_ID?.trim();
    const baseUrl = getAppBaseUrl();
    const redirectUri = `${baseUrl}/auth/kakao/callback`;

    if (!clientId) {
      res.status(400).json({
        error: 'KAKAO_NOT_CONFIGURED',
        callbackUrl: redirectUri,
        message:
          'KAKAO_CLIENT_ID 환경 변수가 설정되지 않았습니다. Kakao Developers REST API 키를 설정해주세요.',
      });
      return;
    }

    const state = crypto.randomBytes(16).toString('hex');
    res.cookie(KAKAO_STATE_COOKIE, state, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 10 * 60 * 1000,
    });

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      state,
    });

    res.json({
      url: `https://kauth.kakao.com/oauth/authorize?${params.toString()}`,
    });
  });

  app.get(
    ['/auth/kakao/callback', '/auth/kakao/callback/'],
    async (req, res) => {
      const code = typeof req.query.code === 'string' ? req.query.code : '';
      const state = typeof req.query.state === 'string' ? req.query.state : '';
      const storedState = req.cookies?.[KAKAO_STATE_COOKIE];

      res.clearCookie(KAKAO_STATE_COOKIE, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
      });

      if (!code || !state || !storedState || state !== storedState) {
        res.status(400).send(`
          <!doctype html>
          <html lang="ko">
            <body style="font-family:sans-serif;background:#070D19;color:#F1F6FF;padding:24px;">
              <h3>카카오 인증 검증에 실패했습니다.</h3>
              <p>창을 닫고 다시 시도해주세요.</p>
            </body>
          </html>
        `);
        return;
      }

      const clientId = process.env.KAKAO_CLIENT_ID?.trim();
      const clientSecret = process.env.KAKAO_CLIENT_SECRET?.trim();
      const redirectUri = `${getAppBaseUrl()}/auth/kakao/callback`;

      if (!clientId) {
        res.status(500).send('Kakao OAuth client is not configured.');
        return;
      }

      try {
        const tokenBody = new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: clientId,
          redirect_uri: redirectUri,
          code,
        });
        if (clientSecret) {
          tokenBody.set('client_secret', clientSecret);
        }

        const tokenResp = await fetch('https://kauth.kakao.com/oauth/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
          },
          body: tokenBody.toString(),
        });

        if (!tokenResp.ok) {
          throw new Error('Failed to exchange Kakao authorization code');
        }

        const tokenData = (await tokenResp.json()) as { access_token?: string };
        if (!tokenData.access_token) {
          throw new Error('Missing Kakao access token');
        }

        const profileResp = await fetch('https://kapi.kakao.com/v2/user/me', {
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
          },
        });

        if (!profileResp.ok) {
          throw new Error('Failed to fetch Kakao user profile');
        }

        const profileData = (await profileResp.json()) as {
          id: number | string;
          kakao_account?: {
            profile?: {
              nickname?: string;
              profile_image_url?: string;
            };
          };
          properties?: {
            nickname?: string;
            profile_image?: string;
          };
        };

        const nickname =
          profileData.kakao_account?.profile?.nickname ||
          profileData.properties?.nickname ||
          `카카오게이머_${String(profileData.id).slice(-4)}`;

        const avatarUrl =
          profileData.kakao_account?.profile?.profile_image_url ||
          profileData.properties?.profile_image ||
          '';

        const sessionToken = signPayload({
          id: `kakao_${profileData.id}`,
          name: nickname,
          avatarUrl,
          provider: 'kakao',
          exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
        } satisfies KakaoSessionPayload);

        res.cookie(KAKAO_SESSION_COOKIE, sessionToken, {
          httpOnly: true,
          secure: true,
          sameSite: 'none',
          maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.send(`
          <!doctype html>
          <html lang="ko">
            <body style="font-family:sans-serif;background:#070D19;color:#F1F6FF;display:grid;place-items:center;height:100vh;margin:0;">
              <div style="text-align:center;">
                <p>카카오톡 로그인이 완료되었습니다.</p>
                <p style="font-size:13px;color:#94A8C7;">잠시 후 창이 자동으로 닫힙니다.</p>
              </div>
              <script>
                if (window.opener) {
                  window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', provider: 'kakao' }, '*');
                  window.close();
                } else {
                  window.location.href = '/';
                }
              </script>
            </body>
          </html>
        `);
      } catch (error) {
        console.error('Kakao OAuth callback error:', error);
        res.status(500).send(`
          <!doctype html>
          <html lang="ko">
            <body style="font-family:sans-serif;background:#070D19;color:#F1F6FF;padding:24px;">
              <h3>카카오 로그인 처리 중 오류가 발생했습니다.</h3>
              <p>창을 닫고 다시 시도해주세요.</p>
            </body>
          </html>
        `);
      }
    }
  );

  app.get('/api/auth/kakao/session', (req, res) => {
    const token = req.cookies?.[KAKAO_SESSION_COOKIE];
    if (!token) {
      res.json({ authenticated: false });
      return;
    }
    const payload = verifyPayload<KakaoSessionPayload>(token);
    if (!payload) {
      res.clearCookie(KAKAO_SESSION_COOKIE, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
      });
      res.json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      user: {
        id: payload.id,
        name: payload.name,
        avatarUrl: payload.avatarUrl || '',
        provider: 'kakao',
      },
    });
  });

  app.post('/api/auth/kakao/logout', (_req, res) => {
    res.clearCookie(KAKAO_SESSION_COOKIE, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
    });
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AZURENEX server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
