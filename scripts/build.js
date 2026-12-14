// Normalize source paths for the pinned compiler on Windows and Linux.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{spawnSync}=require('child_process');
const root=path.resolve(__dirname,'..');
const compiler=require('dendrynexus/lib/parsers/compiler.js');
const { readGameSources, copyBrowserFiles } = require('./project-files.js');
copyBrowserFiles(root);
const files = readGameSources(root);
compiler.compileGame(files,(err,game)=>{
 if(err)throw err;
 compiler.convertGameToJSON(game,2,(error,json)=>{
  if(error)throw error;
  fs.mkdirSync(path.join(root,'out'),{recursive:true});
  fs.writeFileSync(path.join(root,'out/game.json'),json);
  const result=spawnSync(process.execPath,[require.resolve('dendrynexus/lib/cli/main.js'),'make-html','--pretty'],{cwd:root,stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0){process.exitCode=result.status||1;return;}
  fs.copyFileSync(path.join(root,'out/game.json'),path.join(root,'out/html/game.json'));
  // core.js embeds the compiled scenes; refresh its URL whenever the rules change.
  const coreVersion=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'out/html/core.js'))).digest('hex').slice(0,12);
  const indexPath=path.join(root,'out/html/index.html');
  const html=fs.readFileSync(indexPath,'utf8').replace(/src="core\.js(?:\?[^"]*)?"/g,'src="core.js?v='+coreVersion+'"');
  let versioned=html;
  if(!versioned.includes('src="unions.js'))versioned=versioned.replace(/(<script src="game\.js[^>]*><\/script>)/,'<script src="unions-config.js" defer></script>\n    <script src="unions.js" defer></script>\n    $1');
  if(!versioned.includes('href="unions.css'))versioned=versioned.replace(/(<link\b[^>]*href="game\.css[^>]*>)/,'$1\n    <link rel="stylesheet" href="unions.css">');
  if(!versioned.includes('src="presidency.js'))versioned=versioned.replace(/(<script src="game\.js[^>]*><\/script>)/,'<script src="presidency.js" defer></script>\n    $1');
  if(!versioned.includes('src="memorandum.js'))versioned=versioned.replace(/(<script src="game\.js[^>]*><\/script>)/,'<script src="memorandum-config.js" defer></script>\n    <script src="memorandum.js" defer></script>\n    $1');
  if(!versioned.includes('src="action-finance.js'))versioned=versioned.replace(/(<script\b[^>]*src="(?:macro-economy|card-actions)\.js(?:\?[^" ]*)?"[^>]*><\/script>)/,
    '<script src="economy-action-data.js" defer></script>\n    <script src="supplementary-inputs.js" defer></script>\n    <script src="action-finance.js" defer></script>\n    $1');
  // Install the read-only economic screen with the existing game presentation.
  if(!versioned.includes('src="economic-overview.js'))versioned=versioned.replace(/(<script src="game\.js[^>]*><\/script>)/,'<script src="economic-overview.js" defer></script>\n    $1');
  if(!versioned.includes('href="economic-overview.css'))versioned=versioned.replace(/(<link\b[^>]*href="game\.css[^>]*>)/,'$1\n    <link rel="stylesheet" href="economic-overview.css">');
  // Install new sidebar and demographic scripts after Dendry's make-html refresh.
  // This survives subsequent `npm run build` executions.
  if(!versioned.includes('src="demographic-tooltips.js'))versioned=versioned.replace(/(<script src="game\.js[^>]*><\/script>)/,'<script src="demographic-tooltips.js"></script>\n    $1');
  if(!versioned.includes('href="demographic-tooltips.css'))versioned=versioned.replace(/(<link\b[^>]*href="game\.css[^>]*>)/,'$1\n    <link rel="stylesheet" href="demographic-tooltips.css">');
  if(!versioned.includes('src="raster-geometry.js'))versioned=versioned.replace(/(<script src="province-map\.js[^>]*><\/script>)/,'<script src="raster-geometry.js"></script>\n    $1');
  // The former Options-only physical overlay is retired. The authored map toggle lives by Victory margins.
  versioned=versioned.replace(/\s*<tr>\s*<td>Physical map overlay:<\/td>[\s\S]*?<\/tr>\s*<tr><td><hr><\/td><\/tr>/g,'');
  // Party defaults load before all consumers; data.js registers label styles.
  // Map design installed project is loaded BEFORE the portable reader.
  if(!versioned.includes('src="data/map-design-default.js'))versioned=versioned.replace(/(<script src="map-design\.js[^>]*><\/script>)/,'<script src="data/map-design-default.js"></script>\n    $1');
  // The installed map reader is permanent; no authoring editor is shipped.
  if(!versioned.includes('src="map-design.js'))versioned=versioned.replace(/(<script src="province-map\.js[^>]*><\/script>)/,'<script src="map-design.js"></script>\n    $1');
  if(!versioned.includes('src="data/map-design-default.js'))versioned=versioned.replace(/(<script src="map-design\.js[^>]*><\/script>)/,'<script src="data/map-design-default.js"></script>\n    $1');
  if(!versioned.includes('href="map-design.css'))versioned=versioned.replace(/(<link rel="stylesheet" href="province-map\.css[^>]*>)/,'$1\n    <link rel="stylesheet" href="map-design.css">');
  versioned=versioned.replace(/\s*<script[^>]*src="color-palette\.js[^"]*"[^>]*><\/script>/g,'');
  versioned=versioned.replace(/(<script src="data\.js[^>]*><\/script>)/,'<script src="color-palette.js" defer></script>\n    $1');
  // Preserve the macro model include when Dendry regenerates index.html.
  if(!versioned.includes('src="macro-economy.js')) {
    versioned=versioned.replace(/(<script src="rules\.js(?:\?[^"]*)?"(?:\s+defer)?\s*><\/script>)/,
      '<script src="economy-baseline.js"></script>\n    <script src="economy-equations.js"></script>\n    <script src="macro-economy.js"></script>\n    $1');
  }
  // Baseline data must be available before the equations module initializes.
  if(!versioned.includes('src="ministry-passives.js'))versioned=versioned.replace(/(<script\b[^>]*src="macro-economy\.js(?:\?[^"]*)?"[^>]*><\/script>)/,'<script src="ministry-passives.js" defer></script>\n    $1');
  versioned=versioned.replace(/(<script\b[^>]*src="economy-equations\.js(?:\?[^"]*)?"[^>]*><\/script>)(\s*)(<script\b[^>]*src="economy-baseline\.js(?:\?[^"]*)?"[^>]*><\/script>)/,'$3$2$1');
  if(!versioned.includes('src="dynamic-demographics.js')) {
    versioned=versioned.replace(/(<script src="provinces\.js(?:\?[^"]*)?"(?:\s+defer)?\s*><\/script>)/,
      '$1\n     <script src="dynamic-demographics.js"></script>\n     <script src="mission.js"></script>');
  }
  if(!versioned.includes('id="mission_tab"')) {
    versioned=versioned.replace(/(<button[^>]*id="social_issues_tab"[^>]*>Social Issues<\/button>)/,
      '$1\n                     <button class="tab_button" id="mission_tab" onclick="window.changeTab(\'status.mission\', \'mission_tab\');">Land Reform</button>');
  }
  for(const name of ['unions-config.js','unions.js','rubicon-music.js','memorandum-config.js','memorandum.js','presidency.js','economy-action-data.js','supplementary-inputs.js','action-finance.js','economic-overview.js','header-layout.js','demographic-tooltips.js','cyprusgame/js/presentation.js','sandbox-menu.js','save-storage.js','endgame.js','game.js','rules.js','economy-equations.js','economy-baseline.js','ministry-passives.js','macro-economy.js','kurdish-event-media.js','kurdish-organizations.js','peoples-sector.js','social-issues.js','municipalities.js','national-coalition.js','card-actions.js','coalitions.js','data/coalition-actions.js','data/coalition-texts.js','cyprusgame/js/atilla-i.js','cyprusgame/js/campaign.js','cyprusgame/js/roadmap.js','data.js','d3-parliament.js','d3-linegraph.js','data/province-data.js','provinces.js','dynamic-demographics.js','mission.js','data/senate-data.js','senate.js','color-palette.js','map-design.js','raster-geometry.js','province-map.js','data/map-design-default.js','cold-war-registry.js','cold-war-globe-mask.js','cold-war-modes.js','cold-war-decorations.js','cold-war-renderer.js','cold-war-presentation.js','cold-war-government-data.js','cold-war-map.js','cold-war-governments.js']){
    const asset=path.join(root,'out/html',name);if(!fs.existsSync(asset))continue;
    const version=crypto.createHash('sha256').update(fs.readFileSync(asset)).digest('hex').slice(0,12);
    const escaped=name.replace(/\./g,'\\.');
    versioned=versioned.replace(new RegExp('src="'+escaped+'(?:\\?[^"]*)?"','g'),'src="'+name+'?v='+version+'"');
  }
  for(const name of ['unions.css','economic-overview.css','province-map.css','map-design.css','endgame.css','game.css','demographic-tooltips.css']){const version=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'out/html',name))).digest('hex').slice(0,12);versioned=versioned.replace(new RegExp('href="'+name.replace(/\./g,'\\.')+'(?:\\?[^"]*)?"','g'),'href="'+name+'?v='+version+'"');}
  // Preserve execution order while allowing the document to parse in parallel.
  versioned=versioned.replace(/<script src="[^"]+">/g, tag=>tag.slice(0,-1)+' defer>');
  fs.writeFileSync(indexPath,versioned);

 });
});
