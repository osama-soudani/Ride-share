export const environment = {
  production: false,
  /** Same-origin API base. In dev, proxy.conf.json forwards /api -> http://localhost:8086 (ApiGateway). */
  apiUrl: '',
  keycloak: {
    enabled: false,
    url: 'http://localhost:8180',
    realm: 'rideshare',
    clientId: 'rideshare-frontend',
  },
};
