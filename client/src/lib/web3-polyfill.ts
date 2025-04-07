// Import polyfills for web3 libraries
import { Buffer } from 'buffer';
import process from 'process';

// Set up polyfills in the global scope for web3 libraries
if (typeof window !== 'undefined') {
  // @ts-ignore
  window.global = window;
  // @ts-ignore
  window.Buffer = Buffer;
  // @ts-ignore
  window.process = process;
}

export {};