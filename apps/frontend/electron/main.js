const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn, fork } = require('child_process');

let mainWindow = null;
let backendProcess = null;
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
const BACKEND_PORT = 3001;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    title: '스킬 밸런스 도구 v2.0',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    show: false,
    backgroundColor: '#0f0f0f',
  });

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function startBackendServer() {
  return new Promise((resolve, reject) => {
    let backendPath;
    let dbPath;

    if (isDev) {
      // Development mode - use ts-node-dev
      backendPath = path.join(__dirname, '../../backend');
      console.log('Starting backend in development mode from:', backendPath);

      backendProcess = spawn('npx', ['ts-node-dev', '--respawn', '--transpile-only', 'src/index.ts'], {
        cwd: backendPath,
        shell: true,
        env: {
          ...process.env,
          PORT: BACKEND_PORT.toString(),
          NODE_ENV: 'development',
        },
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } else {
      // Production mode - use bundled backend
      backendPath = path.join(process.resourcesPath, 'backend');
      dbPath = path.join(backendPath, 'data.db');

      console.log('Starting backend in production mode from:', backendPath);
      console.log('Database path:', dbPath);

      backendProcess = fork(path.join(backendPath, 'index.js'), [], {
        cwd: backendPath,
        env: {
          ...process.env,
          PORT: BACKEND_PORT.toString(),
          NODE_ENV: 'production',
          DATABASE_URL: `file:${dbPath}`,
        },
        stdio: ['pipe', 'pipe', 'pipe', 'ipc'],
      });
    }

    backendProcess.stdout?.on('data', (data) => {
      const output = data.toString();
      console.log(`Backend: ${output}`);
      if (output.includes('running on') || output.includes('listening')) {
        resolve();
      }
    });

    backendProcess.stderr?.on('data', (data) => {
      console.error(`Backend Error: ${data}`);
    });

    backendProcess.on('error', (err) => {
      console.error('Failed to start backend:', err);
      reject(err);
    });

    backendProcess.on('exit', (code) => {
      console.log(`Backend process exited with code ${code}`);
    });

    // Resolve after timeout in case message is missed
    setTimeout(() => resolve(), 3000);
  });
}

function stopBackendServer() {
  if (backendProcess) {
    console.log('Stopping backend server...');

    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', backendProcess.pid.toString(), '/f', '/t'], { shell: true });
    } else {
      backendProcess.kill('SIGTERM');
    }

    backendProcess = null;
  }
}

// App lifecycle
app.whenReady().then(async () => {
  try {
    await startBackendServer();
    console.log('Backend server started successfully');
  } catch (err) {
    console.error('Backend failed to start:', err);
  }

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  stopBackendServer();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  stopBackendServer();
});

// IPC handlers
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

ipcMain.handle('get-backend-port', () => {
  return BACKEND_PORT;
});
