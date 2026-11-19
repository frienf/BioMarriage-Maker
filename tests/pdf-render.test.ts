import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type ServerResponse } from 'node:http';
import { renderOrderPdf } from '../src/lib/pdf.ts';

test('PDF rendering uses print readiness without waiting for unrelated network activity', async () => {
  let pendingResponse: ServerResponse | undefined;
  let released = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const server = createServer((request, response) => {
    if (request.url === '/pending') {
      pendingResponse = response;
      response.writeHead(200, { 'Content-Type': 'text/plain' });
      response.write('waiting');
      timer = setTimeout(() => {
        released = true;
        response.end();
      }, 10000);
      return;
    }
    response.writeHead(200, { 'Content-Type': 'text/html' });
    response.end(`<!doctype html>
      <html><body><p>Print sample</p><div data-print-ready="false"></div>
      <script>
        fetch('/pending').then(() => document.fonts.ready).then(() => {
          document.querySelector('[data-print-ready]').dataset.printReady = 'true';
        });
      </script></body></html>`);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const previousOrigin = process.env.APP_ORIGIN;
  process.env.APP_ORIGIN = `http://127.0.0.1:${address.port}`;
  try {
    const pdf = await renderOrderPdf('test-token', 0);
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    assert.ok(pendingResponse, 'the unrelated request started');
    assert.equal(released, false, 'the PDF does not wait for the unrelated request');
  } finally {
    if (timer) clearTimeout(timer);
    pendingResponse?.end();
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    if (previousOrigin === undefined) delete process.env.APP_ORIGIN;
    else process.env.APP_ORIGIN = previousOrigin;
  }
});

test('PDF rendering waits for the print readiness signal', async () => {
  let signalled = false;
  const server = createServer((request, response) => {
    if (request.url === '/ready') {
      signalled = true;
      response.writeHead(200).end();
      return;
    }
    response.writeHead(200, { 'Content-Type': 'text/html' });
    response.end(`<!doctype html>
      <html><body><p>Print sample</p><div data-print-ready="false"></div>
      <script>
        setTimeout(() => fetch('/ready').then(() => {
          document.querySelector('[data-print-ready]').dataset.printReady = 'true';
        }), 1000);
      </script></body></html>`);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const previousOrigin = process.env.APP_ORIGIN;
  process.env.APP_ORIGIN = `http://127.0.0.1:${address.port}`;
  try {
    const pdf = await renderOrderPdf('test-token', 0);
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    assert.equal(signalled, true);
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    if (previousOrigin === undefined) delete process.env.APP_ORIGIN;
    else process.env.APP_ORIGIN = previousOrigin;
  }
});
