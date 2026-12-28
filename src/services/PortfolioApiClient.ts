export interface PortfolioApiClient {
  readonly enabled: false;
}

export const staticPortfolioApiClient: PortfolioApiClient = {
  enabled: false
};
