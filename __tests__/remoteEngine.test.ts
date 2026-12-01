import { analyzeMessage } from '@/analyzer';
import { analyzeRemote } from '@/analyzer/remoteEngine';
import { analyzeWithRules } from '@/analyzer/ruleEngine';
import { DISCLAIMER } from '@/analyzer/types';

const TEXT = 'Pay with gift cards within 24 hours or you will be arrested.';
const API = 'https://api.example.test';

const jsonResponse = (status: number, body: unknown) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;

describe('remote analyzer', () => {
  it('uses the server reply when it is valid', async () => {
    const reply = {
      level: 'high',
      redFlags: [{ id: 'gift_card_payment', plainEnglish: 'Gift cards.' }],
      nextStep: 'Do not pay.',
      source: 'ai',
      disclaimer: DISCLAIMER,
    };
    const fetchImpl = jest.fn(async () => jsonResponse(200, reply));
    const report = await analyzeRemote(TEXT, { apiUrl: API, fetchImpl });
    expect(report).toEqual(reply);
    expect(fetchImpl).toHaveBeenCalledWith(`${API}/api/analyze`, expect.objectContaining({ method: 'POST' }));
  });

  it('falls back to the rules when the server says 501', async () => {
    const fetchImpl = jest.fn(async () => jsonResponse(501, { error: 'not_implemented' }));
    const report = await analyzeRemote(TEXT, { apiUrl: API, fetchImpl });
    expect(report).toEqual(analyzeWithRules(TEXT));
    expect(report.source).toBe('rules');
  });

  it('falls back when offline', async () => {
    const fetchImpl = jest.fn(async () => {
      throw new TypeError('Network request failed');
    });
    expect(await analyzeRemote(TEXT, { apiUrl: API, fetchImpl })).toEqual(analyzeWithRules(TEXT));
  });

  it('falls back when the reply has the wrong shape', async () => {
    const fetchImpl = jest.fn(async () => jsonResponse(200, { level: 'safe' }));
    expect((await analyzeRemote(TEXT, { apiUrl: API, fetchImpl })).source).toBe('rules');
  });

  it('gives up after the timeout and falls back', async () => {
    const fetchImpl = jest.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    const started = Date.now();
    const report = await analyzeRemote(TEXT, { apiUrl: API, fetchImpl, timeoutMs: 50 });
    expect(report.source).toBe('rules');
    expect(Date.now() - started).toBeLessThan(2000);
  });

  it('uses the rules when no server URL is set', async () => {
    const fetchImpl = jest.fn();
    expect((await analyzeRemote(TEXT, { apiUrl: '', fetchImpl })).source).toBe('rules');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('default mode is rules (works offline)', async () => {
    expect((await analyzeMessage(TEXT)).source).toBe('rules');
  });
});
