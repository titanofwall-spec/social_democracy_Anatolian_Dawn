const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const manifest = require('./feature-files.json');

function readGameSources(root) {
    const files = [];
    function walk(relative) {
        for (const entry of fs.readdirSync(path.join(root, relative), { withFileTypes: true })) {
            const name = relative + '/' + entry.name;
            if (entry.isDirectory()) walk(name);
            else if (entry.name.endsWith('.dry')) add(name, name);
        }
    }
    function add(source, name) {
        files.push({ name, contents: fs.readFileSync(path.join(root, source), 'utf8') });
    }

    walk('source');
    for (const [source, originalName] of Object.entries(manifest.scenes)) add(source, originalName);
    // Preserve the compiler's original directory walk order and scene names.
    files.sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    return files;
}

function copyBrowserFiles(root) {
    for (const [source, destination] of Object.entries(manifest.browser)) {
        const target = path.join(root, 'out', 'html', destination);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.copyFileSync(path.join(root, source), target);
    }
    // Synchronous data bundle also works when the local game is opened as a file.
    const financialData = [
        ['AnatolianMinistryActionSource','ministry-action-source.json'],
        ['AnatolianSupplementaryInputData','supplementary-inputs.json']
    ].map(([global, file]) => 'globalThis.'+global+'='+fs.readFileSync(path.join(root,'economy/data',file),'utf8')+';').join('\n');
    fs.writeFileSync(path.join(root,'out/html/economy-action-data.js'),financialData);
    require('./map-precompute.js').build(root);
    // Keep map geometry, ID registries and artwork in the same build.
    for(const name of ['cold-war-map.js','cold-war-modes.js','province-map.js','demographic-tooltips.js']){
      const asset=path.join(root,'out/html',name);
      const source=fs.readFileSync(asset,'utf8').replace(/(?:img\/(?:cold-war-|poll-map-)[a-z-]+\.png|img\/demographics\/[a-z-]+\.jpg|data\/(?:election-map-geometry|globe-geometry(?:-post-cyprus)?)\.json)(?:\?v=[a-z0-9-]+)?/g,url=>{
        const image=url.split('?')[0];
        const version=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'out/html',image))).digest('hex').slice(0,12);
        return image+'?v='+version;
      });
      fs.writeFileSync(asset,source);
    }
}

const sceneLocations = new Map(Object.entries(manifest.scenes).map(([source, name]) => [name, source]));

for (const [source, name] of Object.entries(manifest.scenes)) {
    if (name.startsWith('source/scenes/events/cyprus/')) {
        sceneLocations.set('source/scenes/events/' + path.posix.basename(name), source);
    }
}
function sceneSourcePath(root, name) {
    return path.join(root, sceneLocations.get(name) ?? name);
}

module.exports = { readGameSources, copyBrowserFiles, sceneSourcePath };
