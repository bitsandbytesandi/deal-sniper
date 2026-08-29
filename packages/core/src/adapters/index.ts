import { registry } from './registry';
import { AmazonAdapter } from './providers/amazon';
import { BestBuyAdapter } from './providers/bestbuy';

// Register Adapters
registry.register(new AmazonAdapter());
registry.register(new BestBuyAdapter());

export { registry };
export * from './AdapterInterface';
export * from './AmazonAdapter';
export * from './BolAdapter';
export * from './providers/amazon';
export * from './providers/bestbuy';
