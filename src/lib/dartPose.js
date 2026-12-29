// Dart's 3D view (components/BoardModel.vue) turned as the real one is: the
// attitude q of the sensor on its connector (lib/fusion.js: the sensor's axes
// into the room's, Z up, X where it pointed at the start) as the view's turn,
// 3 x 3, column by column. The room is seen from behind the start, a little
// from above: its X goes into the screen, its Y to the left, its Z up.
import { rotate } from './quaternion.js';

// the MPU-6500's own axes, as printed on its board, on the model with the
// board snapped on: X away from Dart, Y to the side, Z out of the top
export const SENSOR_AXES = [[0, 1, 0], [-1, 0, 0], [0, 0, 1]];
const ABOVE = 0.6; // rad
const C = Math.cos(ABOVE), S = Math.sin(ABOVE);

export function poseOf(q) {
  return [0, 1, 2].flatMap((k) => { // the model's x, y, z, each in the sensor's axes, the room's, the view's
    const [x, y, z] = rotate(q, SENSOR_AXES.map((a) => a[k]));
    return [-y, C * z + S * x, S * z - C * x];
  });
}
