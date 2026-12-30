const NativeEnvironment = require('jest-expo/src/preset/nativeEnvironment.js');

/**
 * jest-expo replaces fetch with an empty native stub. Keep Node's real one, so tests send
 * real requests that MSW answers. setup.ts puts it back.
 */
module.exports = class extends NativeEnvironment {
  async setup() {
    await super.setup();
    this.global.__nodeWeb = {
      fetch,
      Request,
      Response,
      Headers,
      AbortController,
      AbortSignal,
    };
  }
};
