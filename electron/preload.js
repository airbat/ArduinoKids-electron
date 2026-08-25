import { contextBridge, ipcRenderer } from 'electron';

const CHANNELS = {
  health: 'health:arduinoCli',
  boards: 'flash:boards',
  compile: 'flash:compile',
  upload: 'flash:upload',
  serialConnect: 'serial:connect',
  serialWrite: 'serial:write',
  serialDisconnect: 'serial:disconnect',
  serialData: 'serial:data',
  serialClosed: 'serial:closed',
  projectsList: 'projects:list',
  projectsSave: 'projects:save',
  projectsDelete: 'projects:delete',
};

contextBridge.exposeInMainWorld('arduinoKids', {
  health: () => ipcRenderer.invoke(CHANNELS.health),
  flash: {
    fetchBoards: () => ipcRenderer.invoke(CHANNELS.boards),
    compileSketch: (payload) => ipcRenderer.invoke(CHANNELS.compile, payload),
    uploadSketch: (payload) => ipcRenderer.invoke(CHANNELS.upload, payload),
  },
  serial: {
    connect: (payload) => ipcRenderer.invoke(CHANNELS.serialConnect, payload),
    write: (text) => ipcRenderer.invoke(CHANNELS.serialWrite, { text }),
    disconnect: () => ipcRenderer.invoke(CHANNELS.serialDisconnect),
    onEvent: (handler) => {
      const onData = (_event, line) => handler({ type: 'data', line });
      const onClosed = () => handler({ type: 'closed' });
      ipcRenderer.on(CHANNELS.serialData, onData);
      ipcRenderer.on(CHANNELS.serialClosed, onClosed);
      return () => {
        ipcRenderer.removeListener(CHANNELS.serialData, onData);
        ipcRenderer.removeListener(CHANNELS.serialClosed, onClosed);
      };
    },
  },
  projects: {
    list: () => ipcRenderer.invoke(CHANNELS.projectsList),
    save: (name, xml) => ipcRenderer.invoke(CHANNELS.projectsSave, { name, xml }),
    delete: (id) => ipcRenderer.invoke(CHANNELS.projectsDelete, { id }),
  },
});
