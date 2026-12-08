import './startup/installHandler';
import { registerRootComponent } from 'expo';

// Flip to true to run the standalone native-module boot check instead of the app.
const BOOT_CHECK = false;

if (BOOT_CHECK) {
  const BootCheck = require('./debug/BootCheck').default;
  registerRootComponent(BootCheck);
} else {
  const App = require('./App').default;
  registerRootComponent(App);
}
