export interface IElectronAPI {
  openWin: (arg: string) => Promise<void>
}

declare global {
  interface Window {
    ipcRenderer: {
      invoke: (channel: string, ...args: any[]) => Promise<any>
      on: (channel: string, listener: (event: any, ...args: any[]) => void) => void
      removeAllListeners: (channel: string) => void
      send: (channel: string, ...args: any[]) => void
    }
    electronAPI: IElectronAPI
  }
} 