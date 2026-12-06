import { createServer } from 'node:net';

/**
 * @param {number} port
 * @param {string} [host]
 * @returns {Promise<boolean>}
 */
const canListen = (port, host) =>
  new Promise((done) => {
    const server = createServer();
    server.once('error', () => done(false));
    server.listen(port, host, () => server.close(() => done(true)));
  });

/**
 * The servers listen on 127.0.0.1 or on all interfaces, so the port must be free on each of them.
 * macOS lets 127.0.0.1 and :: bind next to a 0.0.0.0 listener, such as @mocks-server, so 0.0.0.0 needs its own check.
 * @param {number} port
 */
const isPortFree = async (port) =>
  (await canListen(port, '127.0.0.1')) && (await canListen(port, '0.0.0.0')) && (await canListen(port));

export { isPortFree };
