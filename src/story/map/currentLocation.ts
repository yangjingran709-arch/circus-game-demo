import { referenceScale } from '../layout';

// The initial red route segment in the supplied map art, in reference coordinates.
const bounds = { x: 768, y: 494, width: 207, height: 84 };
const edge = '0% 28%, 47% 28%, 49% 0%, 67% 11%, 83% 13%, 100% 10%, 99% 98%, 84% 100%, 62% 97%, 45% 91%, 27% 79%, 13% 60%';

export const currentLocationStyle = {
  left: bounds.x * referenceScale,
  top: bounds.y * referenceScale,
  width: bounds.width * referenceScale,
  height: bounds.height * referenceScale,
  clipPath: `polygon(${edge})`,
};
