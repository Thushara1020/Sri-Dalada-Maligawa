import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { readdirSync, readFileSync } from 'node:fs';
import { createModelModule, modelFiles } from './tools/model-module.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const moduleId = '\0virtual:temple-model';
export default defineConfig({
  plugins: [react(), {
    name: 'temple-procedural-model',
    resolveId(id) { if (id === 'virtual:temple-model') return moduleId; },
    load(id) { if (id === moduleId) return createModelModule(root); },
    configureServer(server) { server.watcher.add(modelFiles.map(file => resolve(root, file))); },
    handleHotUpdate({ file, server }) {
      if (!modelFiles.some(name => resolve(root, name) === file)) return;
      const module = server.moduleGraph.getModuleById(moduleId);
      if (module) server.moduleGraph.invalidateModule(module);
      server.ws.send({ type: 'full-reload' });
      return [];
    },
    generateBundle() {
      for (const file of readdirSync(resolve(root, 'type')).filter(name => name.endsWith('-OFL.txt'))) {
        this.emitFile({ type: 'asset', fileName: 'licenses/' + file, source: readFileSync(resolve(root, 'type', file)) });
      }
    }
  }],
  build: {
    rolldownOptions: { output: { codeSplitting: { groups: [
      { name: 'three', test: /node_modules\/three\// },
      { name: 'react', test: /node_modules\/(react|react-dom|@react-three\/fiber)\// }
    ] } } }
  }
});
