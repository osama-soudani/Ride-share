export const environment = {
  production: false,
  /** Same-origin API base. In dev, proxy.conf.json forwards /api -> http://localhost:8086 (ApiGateway). */
  apiUrl: '',
  /** Direct WebSocket endpoint for the chat service in local development. */
  wsUrl: 'http://localhost:8083',
  keycloak: {
    enabled: true,
    url: 'http://localhost:8180',
    realm: 'rideshare',
    clientId: 'rideshare-frontend',
  },
};
