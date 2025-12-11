/**
 * Test Suite: Dev Server Functionality
 * Story 1.1: Initialize Next.js Project with TypeScript and Tailwind
 *
 * This test validates that:
 * - The dev server can start successfully
 * - The default page is accessible at http://localhost:3000
 */

const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const DEV_SERVER_TIMEOUT = 60000; // 60 seconds for server to start
const PORT = 3000;

describe('Story 1.1: Dev Server Functionality', () => {
  let devServerProcess = null;

  // Helper function to check if server is responding
  const waitForServer = (maxAttempts = 30, interval = 2000) => {
    return new Promise((resolve, reject) => {
      let attempts = 0;

      const checkServer = () => {
        attempts++;

        const req = http.get(`http://localhost:${PORT}`, (res) => {
          if (res.statusCode === 200) {
            resolve(true);
          } else {
            if (attempts < maxAttempts) {
              setTimeout(checkServer, interval);
            } else {
              reject(new Error(`Server did not respond with 200 after ${maxAttempts} attempts`));
            }
          }
        });

        req.on('error', (err) => {
          if (attempts < maxAttempts) {
            setTimeout(checkServer, interval);
          } else {
            reject(new Error(`Server failed to start: ${err.message}`));
          }
        });

        req.end();
      };

      checkServer();
    });
  };

  afterEach((done) => {
    if (devServerProcess) {
      devServerProcess.kill();
      devServerProcess = null;
      // Wait a bit for the port to be released
      setTimeout(done, 2000);
    } else {
      done();
    }
  });

  test('npm run dev starts the development server successfully', async () => {
    // Start the dev server
    devServerProcess = spawn('npm', ['run', 'dev'], {
      cwd: PROJECT_ROOT,
      shell: true,
      stdio: 'pipe'
    });

    let serverOutput = '';
    let serverError = '';

    devServerProcess.stdout.on('data', (data) => {
      serverOutput += data.toString();
    });

    devServerProcess.stderr.on('data', (data) => {
      serverError += data.toString();
    });

    // Wait for server to be ready
    try {
      await waitForServer();

      // Verify server is running
      expect(devServerProcess.killed).toBe(false);
      expect(devServerProcess.exitCode).toBeNull();
    } catch (error) {
      console.error('Server output:', serverOutput);
      console.error('Server error:', serverError);
      throw error;
    }
  }, DEV_SERVER_TIMEOUT);

  test('default page renders at http://localhost:3000', async () => {
    // Start the dev server
    devServerProcess = spawn('npm', ['run', 'dev'], {
      cwd: PROJECT_ROOT,
      shell: true,
      stdio: 'pipe'
    });

    // Wait for server to be ready
    await waitForServer();

    // Make a request to the default page
    const response = await new Promise((resolve, reject) => {
      http.get(`http://localhost:${PORT}`, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data
          });
        });
      }).on('error', reject);
    });

    // Verify response
    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
    expect(response.body).toBeTruthy();
    expect(response.body.length).toBeGreaterThan(0);

    // Verify it's a valid HTML page
    expect(response.body).toContain('<!DOCTYPE html>');
    expect(response.body).toContain('<html');
    expect(response.body).toContain('</html>');
  }, DEV_SERVER_TIMEOUT);

  test('server responds with HTML content containing React root', async () => {
    // Start the dev server
    devServerProcess = spawn('npm', ['run', 'dev'], {
      cwd: PROJECT_ROOT,
      shell: true,
      stdio: 'pipe'
    });

    // Wait for server to be ready
    await waitForServer();

    // Make a request to the default page
    const response = await new Promise((resolve, reject) => {
      http.get(`http://localhost:${PORT}`, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          resolve({
            body: data
          });
        });
      }).on('error', reject);
    });

    // Verify it contains Next.js specific elements
    expect(response.body).toContain('__next');
  }, DEV_SERVER_TIMEOUT);
});
