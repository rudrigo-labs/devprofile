import { apiProvider } from './apiProvider';
import { jsonProvider } from './jsonProvider';
import type { PortfolioProvider } from './portfolioProvider';

const dataSource = (import.meta.env.VITE_DATA_SOURCE ?? 'json').toLowerCase();

export const portfolioService: PortfolioProvider =
    dataSource === 'api' ? apiProvider : jsonProvider;