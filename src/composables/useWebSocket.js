import websocketManager from 'src/utils/websocketManager'

export function useWebSocket() {
  return {
    ws: websocketManager.ws,
    isConnected: websocketManager.isConnected,
    connect: () => websocketManager.connect(),
    disconnect: () => websocketManager.disconnect(),
    send: (type, payload, channel) => websocketManager.send(type, payload, channel),
  }
}
