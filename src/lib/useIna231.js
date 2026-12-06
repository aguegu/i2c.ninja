// An INA226 or INA231 on a bridge (lib/usePowerMonitor.js)
import { usePowerMonitor } from './usePowerMonitor.js';
import { INA231_FAMILY } from './powerMonitors.js';

export const useIna231 = (options) => usePowerMonitor(INA231_FAMILY, options);
