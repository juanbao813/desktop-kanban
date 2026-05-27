import {
  app,
  BrowserWindow,
  Tray,
  Menu,
  globalShortcut,
  ipcMain,
  screen,
  nativeImage,
} from 'electron';
import path from 'path';
import * as store from './store';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;
let currentOpacity = 0.92;

const WIN_WIDTH = 360;
const WIN_HEIGHT = 620;

function createTrayIcon(): Electron.NativeImage {
  const iconPath = path.join(app.getAppPath(), 'assets', 'tray-icon.png');
  try {
    return nativeImage.createFromPath(iconPath);
  } catch {
    const size = 16;
    const buf = Buffer.alloc(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      const o = i * 4;
      buf[o] = 99;
      buf[o + 1] = 102;
      buf[o + 2] = 241;
      buf[o + 3] = 255;
    }
    const png = nativeImage.createFromBuffer(buf, {
      width: size,
      height: size,
      scaleFactor: 1.0,
    });
    return png.isEmpty() ? nativeImage.createEmpty() : png;
  }
}

function createWindow(): void {
  const { width: screenWidth, height: screenHeight } =
    screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    width: WIN_WIDTH,
    height: WIN_HEIGHT,
    x: screenWidth - WIN_WIDTH - 10,
    y: 10,
    minWidth: 280,
    minHeight: 400,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    resizable: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.setOpacity(currentOpacity);

  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      mainWindow?.hide();
    }
  });
}

function createTray(): void {
  const icon = createTrayIcon();
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show / Hide',
      click: () => {
        if (mainWindow?.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow?.show();
          mainWindow?.focus();
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setToolTip('Desktop Kanban');
  tray.setContextMenu(contextMenu);
  tray.on('click', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow?.show();
      mainWindow?.focus();
    }
  });
}

function registerIPC(): void {
  ipcMain.handle('toggle-always-on-top', (_, onTop: boolean) => {
    mainWindow?.setAlwaysOnTop(onTop);
    return mainWindow?.isAlwaysOnTop() ?? true;
  });

  ipcMain.handle('set-opacity', (_, opacity: number) => {
    currentOpacity = opacity;
    mainWindow?.setOpacity(opacity);
    return opacity;
  });

  ipcMain.handle('get-window-state', () => {
    return {
      isAlwaysOnTop: mainWindow?.isAlwaysOnTop() ?? true,
      opacity: currentOpacity,
    };
  });

  // Data
  ipcMain.handle('get-kanban-data', () => store.getAllData());

  // Columns
  ipcMain.handle('add-column', (_, title: string) => store.addColumn(title));
  ipcMain.handle('update-column', (_, id: string, title: string) =>
    store.updateColumn(id, title),
  );
  ipcMain.handle('delete-column', (_, id: string) => store.deleteColumn(id));

  // Tasks
  ipcMain.handle('add-task', (_, columnId: string, data: { title: string; color: string; tags: string[]; deadline?: string | null }) =>
    store.addTask(columnId, data),
  );
  ipcMain.handle('update-task', (_, id: string, data: Partial<{ title: string; description: string; deadline: string | null; color: string; tags: string[]; completed: boolean }>) =>
    store.updateTask(id, data),
  );
  ipcMain.handle('delete-task', (_, id: string) => store.deleteTask(id));
  ipcMain.handle('move-task', (_, taskId: string, toColumnId: string) =>
    store.moveTask(taskId, toColumnId),
  );
  ipcMain.handle('complete-task', (_, id: string) => store.completeTask(id));
  ipcMain.handle('restore-task', (_, id: string) => store.restoreTask(id));

  // Sub-tasks
  ipcMain.handle('add-sub-task', (_, taskId: string, parentId: string | null, title: string) =>
    store.addSubTask(taskId, parentId, title),
  );
  ipcMain.handle('toggle-sub-task', (_, taskId: string, subTaskId: string) =>
    store.toggleSubTask(taskId, subTaskId),
  );
  ipcMain.handle('delete-sub-task', (_, taskId: string, subTaskId: string) =>
    store.deleteSubTask(taskId, subTaskId),
  );

  // Window resize
  ipcMain.handle('set-window-size', (_, w: number, h: number) => {
    mainWindow?.setSize(w, h);
  });
}

app.whenReady().then(() => {
  createWindow();
  createTray();
  registerIPC();

  globalShortcut.register('CmdOrCtrl+Shift+Space', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow?.show();
      mainWindow?.focus();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});
