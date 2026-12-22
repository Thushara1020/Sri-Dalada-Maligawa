import { createTempleModel } from 'virtual:temple-model';
import { createThreeResources } from './threeResources.js';

let pending;
const paint = () => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
export function loadTemple(report) {
  if (!pending) pending = (async () => {
    report('preparing', 5);
    await document.fonts.ready;
    await paint();
    const model = createTempleModel(report);
    report('meshes', 75);
    await paint();
    const resources = createThreeResources(model);
    report('sky', 92);
    await paint();
    resources.sky(false);
    return { model, resources };
  })().catch(error => { pending = undefined; throw error; });
  return pending;
}
