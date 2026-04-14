import { contextBridge, ipcRenderer } from 'electron';

const CHANNELS = {
  health: 'health:arduinoCli',
  boards: 'flash:boards',
  compile: 'flash:compile',
  upload: 'flash:upload',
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
  projects: {
    list: () => ipcRenderer.invoke(CHANNELS.projectsList),
    save: (name, xml) => ipcRenderer.invoke(CHANNELS.projectsSave, { name, xml }),
    delete: (id) => ipcRenderer.invoke(CHANNELS.projectsDelete, { id }),
  },
});
