export const environment = {
  production: false,
  /** Same-origin API base. In dev, proxy.conf.json forwards /api -> http://localhost:8086 (ApiGateway). */
  apiUrl: '',
  keycloak: {
    enabled: true,
    url: 'http://127.0.0.1:8081',
    realm: 'rideshare',
    clientId: 'rideshare-frontend',
  },
};
