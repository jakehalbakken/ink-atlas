// The page of Try designs (idea-studio.js): its styles and markup, on the app's own tokens and controls
// (.btn, .seg, .lbl, ink-slider), so it follows light and dark, the text size and the Pencil like every panel.
// Every id starts with "is" so none can be mistaken for one of the app's.
const mask = (d, fill = false) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${fill ? 'black' : 'none'}" stroke="black" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`)}")`;
const HEART = 'M12 20.3S3.6 15.4 3.6 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.4 2.5c0 6.1-8.4 11-8.4 11z';
const icon = (name, img) => `#ideaStudio .${name}::before{-webkit-mask-image:${img};mask-image:${img}}`;

export const CSS = `
#ideaStudio{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden;background:var(--surface-solid);color:var(--text);font:500 15px/1.35 var(--body)}
#ideaStudio[open]{display:flex;flex-direction:column}#ideaStudio::backdrop{background:#000}
#ideaStudio [hidden]{display:none!important}
#ideaStudio p,#ideaStudio h2{margin:0}
#ideaStudio header{flex:none;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) calc(16px + env(safe-area-inset-right)) 10px calc(20px + env(safe-area-inset-left));border-bottom:1px solid var(--line)}
#ideaStudio header h2{flex:1;min-width:0;font:650 19px/1.2 var(--display);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#isMain{flex:1;min-height:0;display:flex;gap:20px;padding:14px calc(16px + env(safe-area-inset-right)) calc(14px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left))}
#isLook{flex:1 1 0;min-width:0;min-height:0;display:flex;flex-direction:column;gap:10px}
#isStage{position:relative;flex:1 1 0;min-height:0;display:flex;align-items:center;justify-content:center;border-radius:var(--r-lg);overflow:hidden;background:var(--stage-b)}
#isCanvas{display:block;width:100%;height:100%;object-fit:contain;touch-action:none;cursor:grab;-webkit-touch-callout:none;outline-offset:-3px}
#isCanvas.still{cursor:default}#isCanvas.marking{cursor:crosshair}
#isHint{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);width:max-content;max-width:calc(100% - 20px);padding:6px 12px;border-radius:999px;background:rgba(20,19,18,.72);color:#f5f2ee;font-size:13px;line-height:1.3;text-align:center;pointer-events:none}
#isHint:empty{display:none}
#isStage .isTag{position:absolute;left:10px;padding:3px 10px;border-radius:999px;background:rgba(20,19,18,.72);color:#f5f2ee;font-size:13px;font-weight:600;pointer-events:none;max-width:calc(100% - 20px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#isTagA{top:10px}#isTagB{top:calc(50% + 10px)}#isStage.across #isTagB{top:10px;left:calc(50% + 10px)}
#isViews{display:flex;flex:none}#isViews .btn{flex:1 1 0;padding:0 6px}
#isNamebar{flex:none;display:flex;align-items:center;gap:6px}
#isNamebar .btn{flex:none;width:48px;padding:0}
#isTitle{flex:1;min-width:0;text-align:center;display:flex;flex-direction:column}
#isName{font-weight:650;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#isSub{font-size:13px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#isStep{font-size:22px;line-height:1}
#isFav[aria-pressed=true]{color:var(--live);background:var(--fill);border-color:var(--line)}
#isPair{flex:none;display:flex;gap:8px}#isPair>.btn{flex:none}#isPair #isPin{flex:1}#isAB{flex:1;min-width:0;grid-template-columns:repeat(3,minmax(0,1fr))}
#isSide{flex:0 0 min(372px,42%);min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;display:flex;flex-direction:column;gap:12px}
#isSide>*{flex:none}
#isSide .pane{display:flex;flex-direction:column;gap:12px}
#isSets{display:flex;gap:6px;overflow-x:auto;overscroll-behavior:contain;touch-action:pan-x;scrollbar-width:none;padding:2px 0}#isSets::-webkit-scrollbar{display:none}
#isSets .btn{flex:none;padding:0 14px;border-radius:999px;font-size:14px}
#isGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#isGrid .thumb{position:relative;display:flex;flex-direction:column;gap:4px;min-width:0;padding:5px 5px 7px;border:0;border-radius:var(--r-md);background:var(--fill);color:var(--text);font:600 12px/1.2 var(--body);cursor:pointer;text-align:center;-webkit-tap-highlight-color:transparent}
#isGrid .thumb img{display:block;width:100%;aspect-ratio:1.45;object-fit:contain;padding:4px;background:#fff;border-radius:10px;pointer-events:none}
#isGrid .thumb span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#isGrid .thumb[aria-pressed=true]{box-shadow:inset 0 0 0 2.5px var(--text)}
#isGrid .thumb .h{position:absolute;right:9px;top:9px;width:16px;height:16px;background:#d92d20;-webkit-mask:${mask(HEART, true)} center/contain no-repeat;mask:${mask(HEART, true)} center/contain no-repeat}
#isSide .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}#isSide .three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
#isSide .three .btn{padding:0 4px;font-size:14px}
#isInks i{flex:none;width:12px;height:12px;border-radius:50%;box-shadow:0 0 0 1px var(--line-strong)}
#isSide .sub{font-size:13px;line-height:1.38;color:var(--muted)}
#isSide .head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;font-weight:650}
#isPrompt{display:block;width:100%;min-height:104px;padding:11px 13px;border:1px solid var(--line);border-radius:var(--r-md);background:var(--fill);color:inherit;font:16px/1.35 var(--body);resize:none;touch-action:auto;-webkit-user-select:text;user-select:text}
#isSide .set{border-radius:var(--r-md);background:var(--fill-soft);overflow:hidden}
#isSide .set>*{display:flex;align-items:center;gap:12px;min-height:56px;padding:6px 13px;font-size:15px;cursor:pointer}#isSide .set>*+*{border-top:1px solid var(--line)}
#isSide .set input{flex:none;width:22px;height:22px;margin:0;accent-color:var(--accent-fill)}
#isSide .set span{flex:1;min-width:0}#isSide .set small{display:block;font-size:13px;color:var(--muted);font-weight:400;line-height:1.3}
#isSide .set img{flex:none;width:42px;height:42px;object-fit:contain;border-radius:8px;background:#fff}
#isCount{grid-template-columns:repeat(4,minmax(0,1fr))}
#isFit{border-radius:var(--r-md);background:var(--fill-soft);padding:0 13px}
#isFit summary{min-height:48px;display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none;font-weight:600;-webkit-tap-highlight-color:transparent}#isFit summary::-webkit-details-marker{display:none}
#isFit summary span{flex:1;text-align:right;font-weight:400;font-size:13px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#isFit summary::after{content:"";flex:none;width:8px;height:8px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:translateY(-2px) rotate(45deg)}#isFit[open]>summary::after{transform:translateY(2px) rotate(-135deg)}
#isFit .in{display:flex;flex-direction:column;gap:8px;padding:0 0 13px}
.isSay{padding:11px 13px;border-radius:var(--r-md);background:var(--fill-soft);font-size:14px;line-height:1.38;overflow-wrap:anywhere;display:flex;flex-direction:column;gap:9px}
.isSay:empty{display:none!important}.isSay .row{display:flex;gap:8px}.isSay .row .btn{flex:1}
#isCut{flex:none;color:var(--text);background:color-mix(in srgb,var(--danger-fill) 14%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--danger-fill) 45%,transparent)}
#ideaStudio[data-busy] #isMain{opacity:.6}
${icon('isHeart', mask(HEART))}${icon('isHeart[aria-pressed=true]', mask(HEART, true))}
${icon('isBack', mask('M15 5l-7 7 7 7'))}${icon('isOn', mask('M9 5l7 7-7 7'))}
#ideaStudio :is(.isHeart,.isBack,.isOn)::before{content:"";flex:none;width:22px;height:22px;background:currentColor;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:center;mask-position:center;-webkit-mask-size:contain;mask-size:contain}
@media (max-width:999px) and (min-width:700px) and (orientation:portrait){#isMain{flex-direction:column;gap:12px}#isLook{flex:1 1 54%}#isSide{flex:1 1 46%}#isGrid{grid-template-columns:repeat(6,minmax(0,1fr))}}
@media (max-width:699px){
#ideaStudio header{padding-left:calc(14px + env(safe-area-inset-left));padding-right:calc(10px + env(safe-area-inset-right))}#ideaStudio header h2{font-size:17px}#isWhere{display:none}#ideaStudio header .btn{padding:0 12px}
#isMain{flex-direction:column;gap:12px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:10px 12px calc(14px + env(safe-area-inset-bottom))}
#isLook{flex:none;gap:8px}#isStage{flex:none;height:min(42vh,370px)}#isSide{flex:none;overflow:visible}
#isViews .btn{font-size:14px;padding:0 3px}}
@media (max-height:560px) and (min-width:700px){#isStage{min-height:150px}#isLook{overflow-y:auto}}
@media (prefers-reduced-motion:no-preference){#ideaStudio[open]{animation:ia-rise .25s cubic-bezier(.2,.9,.25,1.04)}}
`;

const b = (id, cls, text, more = '') => `<button class="btn ${cls}" type="button" id="${id}" ${more}>${text}</button>`;
export const PAGE = `
<header><h2 id="isHead">Try designs<span id="isWhere"> here</span></h2>${b('isCancel', 'quiet', 'Cancel')}${b('isAdd', 'primary', 'Add to plan', 'disabled')}</header>
<div id="isMain">
 <section id="isLook" aria-label="The design in your spot">
  <div id="isStage"><canvas id="isCanvas" width="896" height="896" role="img" tabindex="0"></canvas><span class="isTag" id="isTagA" hidden></span><span class="isTag" id="isTagB" hidden></span><p id="isHint"></p></div>
  <div class="seg" id="isViews" role="group" aria-label="Where to see it">${b('isSkin', '', 'Skin')}${b('isBody', '', 'On you')}${b('isPhoto0', '', 'Photo 1', 'hidden')}${b('isPhoto1', '', 'Photo 2', 'hidden')}${b('isWhite', '', 'On white')}</div>
  <div class="isSay" id="isCut" role="status" hidden></div>
  <div id="isNamebar">${b('isPrev', 'isBack', '', 'aria-label="Design before"')}<div id="isTitle" aria-live="polite"><span id="isName"></span><span id="isSub"></span></div>${b('isNext', 'isOn', '', 'aria-label="Next design"')}${b('isFav', 'isHeart', '', 'aria-label="Favorite this version" aria-pressed="false" disabled')}</div>
  <div id="isPair" role="group" aria-label="Compare two">${b('isPin', '', 'Compare with another')}<div class="seg" id="isAB" role="group" aria-label="Which one shows" hidden>${b('isShowA', '', 'A')}${b('isShowB', '', 'B')}${b('isShowBoth', '', 'Both')}</div>${b('isUnpin', 'quiet', 'Done', 'aria-label="Stop comparing" hidden')}</div>
 </section>
 <aside id="isSide" data-scroll aria-label="Designs and changes">
  <div class="seg" id="isTabs" role="group" aria-label="Designs, remix or a new idea">${b('isTabDesigns', '', 'Designs', 'aria-pressed="true"')}${b('isTabRemix', '', 'Remix', 'aria-pressed="false"')}${b('isTabIdeas', '', 'Ideas', 'aria-pressed="false"')}</div>
  <div class="isSay" id="isMsg" role="status" aria-live="polite"></div>
  <div class="pane" id="isDesigns">
   <div id="isSets" role="group" aria-label="Which designs" data-scroll></div>
   <div id="isGrid" role="group" aria-label="Pick a design"></div>
   <p class="sub" id="isSetNote"></p>
   ${b('isSheet', '', 'Save favorites as a flash sheet', 'hidden')}
   <div class="two">${b('isBring', '', 'Import designs')}${b('isTry', '', 'Try on a photo')}</div>
   <input hidden type="file" id="isArtFiles" multiple accept="image/png,image/jpeg,image/webp"><input hidden type="file" id="isPhotoFiles" multiple accept="image/*">
   ${b('isRemark', 'quiet', 'Mark the spot on this photo again', 'hidden')}
  </div>
  <div class="pane" id="isRemix" hidden>
   <div class="head"><span>Rays</span>${b('isPlain', 'quiet', 'Back to the original')}</div>
   <div class="three" id="isRays" role="group" aria-label="Rays"></div>
   <p class="sub" id="isMixNote"></p>
   <div class="head"><span>Ink</span></div><div class="three" id="isInks" role="group" aria-label="Ink"></div>
   <p class="sub">Heart a version to keep it while you try others.</p>
  </div>
  <div class="pane" id="isIdeas" hidden>
   <textarea id="isPrompt" maxlength="1800" aria-label="Describe your idea"></textarea>
   <div class="set"><label><input type="checkbox" id="isFrom" checked><span>Start from this design<small id="isFromName"></small></span><img id="isFromPic" alt=""></label>
    <label id="isNearRow"><input type="checkbox" id="isNear"><span>Match the tattoos around it<small>Sends a flat picture of this patch of skin and its ink</small></span><img id="isNearPic" alt=""></label></div>
   <div class="pane" id="isRemote">
    <div class="lbl">How many<div class="seg" id="isCount" role="group" aria-label="How many designs">${[1, 2, 3, 4].map((n) => `<button class="btn" type="button" data-n="${n}" aria-pressed="${n === 4}">${n}</button>`).join('')}</div></div>
    ${b('isPrice', 'primary', 'See the price')}${b('isMake', 'primary', '', 'hidden')}
    <p class="sub" id="isSends"></p>
   </div>
   <div class="pane" id="isLocal"><p class="sub">Making new designs here isn't switched on yet. Copy your idea with the picture into any image maker, then tap Import designs to try what it draws on this spot.</p>
    <div class="two">${b('isCopy', '', 'Copy my idea')}${b('isSaveRef', '', 'Save the picture')}</div></div>
   <textarea id="isFallback" rows="5" readonly hidden aria-label="Your idea, to copy"></textarea>
  </div>
  <details id="isFit"><summary>Size and position<span id="isFitIs"></span></summary><div class="in">
   <div class="lbl">Size<ink-slider id="isSize" min="35" max="155" default="100" origin="100" step="1" unit="%" aria-label="Size"></ink-slider></div>
   <div class="lbl">Turn<ink-slider id="isTurn" min="-180" max="180" default="0" step="1" unit="°" aria-label="Turn"></ink-slider></div>
   <div class="lbl">Up and down<ink-slider id="isLift" min="-35" max="35" default="0" step="1" unit="%" aria-label="Up and down"></ink-slider></div>
   ${b('isRecenter', '', 'Fit it to the spot again')}</div></details>
 </aside>
</div>`;
