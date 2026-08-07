(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return Math.round(e*100)/100}function t(e){return e.toLocaleString(void 0,{minimumFractionDigits:2,maximumFractionDigits:2})}var n=999999999999,r=`casino-session`;function i(){s&&sessionStorage.setItem(r,JSON.stringify(s))}function a(){let e=sessionStorage.getItem(r);if(!e)return!1;try{let t=JSON.parse(e);if(typeof t.startingBankroll==`number`&&typeof t.currentBankroll==`number`)return s=t,!0}catch{}return!1}function o(){sessionStorage.removeItem(r)}var s=null;function c(e){if(!Number.isFinite(e)||e<=0||e>999999999999)throw Error(`startingBankroll must be a positive, finite number no greater than ${n}.`);s={startingBankroll:e,currentBankroll:e},i()}function l(){if(!s)throw Error(`No active session. Call startSession() before getSession().`);return s}function u(t){let n=l();n.currentBankroll=e(n.currentBankroll+t),i()}var d=`casino-statistics`;function f(){h&&sessionStorage.setItem(d,JSON.stringify(h))}function p(){let e=sessionStorage.getItem(d);if(!e)return!1;try{let t=JSON.parse(e);if(typeof t.totalBets==`number`&&typeof t.startingBankroll==`number`)return h=t,!0}catch{}return!1}function m(){sessionStorage.removeItem(d)}var h=null;function g(e){h={startingBankroll:e,peakBankroll:e,lowestBankroll:e,totalBets:0,totalWins:0,totalWagered:0,totalPayout:0,largestWin:0,largestLoss:0,currentWinStreak:0,currentLoseStreak:0,longestWinStreak:0,longestLoseStreak:0,gamesPlayedByType:{},sessionStartTime:Date.now(),sessionEndTime:null},f()}function _(){if(!h)throw Error(`Statistics not initialized. Call initStatistics() first.`);return h}function v(e,t){let n=_();if(n.totalBets+=1,n.totalWagered+=e.bet,n.gamesPlayedByType[e.game]=(n.gamesPlayedByType[e.game]??0)+1,e.won)n.totalWins+=1,n.totalPayout+=e.bet+e.netChange,n.largestWin=Math.max(n.largestWin,e.netChange),n.currentWinStreak+=1,n.currentLoseStreak=0,n.longestWinStreak=Math.max(n.longestWinStreak,n.currentWinStreak);else{let t=Math.abs(e.netChange);n.largestLoss=Math.max(n.largestLoss,t),n.currentLoseStreak+=1,n.currentWinStreak=0,n.longestLoseStreak=Math.max(n.longestLoseStreak,n.currentLoseStreak)}n.peakBankroll=Math.max(n.peakBankroll,t),n.lowestBankroll=Math.min(n.lowestBankroll,t),f()}function y(){let e=_();return e.totalBets===0?0:e.totalWins/e.totalBets*100}function b(){let e=_();e.sessionEndTime=Date.now()}function x(){let e=_();return(e.sessionEndTime??Date.now())-e.sessionStartTime}function S(){return Math.random()}function C(e=.5){return S()<e}function w(t,n){if(!Number.isFinite(t)||t<=0)throw Error(`bet must be a positive, finite number.`);let r=C()?`heads`:`tails`,i=r===n;return{playerChoice:n,outcome:r,won:i,bet:t,payout:i?e(t*2):0,netChange:i?e(t):-t}}function T(e){let t=Math.floor(e/1e3),n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=t%60;return n>0?`${n}h ${r}m`:r>0?`${r}m ${i}s`:`${i}s`}var E={coinFlip:`Coin Flip`,dice:`Dice`},D={coinFlip:`🪙`,dice:`🎲`};function O(e,n,r,i){let a=[`🎰 Browser Casino Session`,`──────────────────`];a.push(`💰 Bankroll`),a.push(`--------------`),a.push(`Starting: $${t(n.startingBankroll)}`),a.push(`Peak: $${t(n.peakBankroll)}`),a.push(`Final: $${t(e.currentBankroll)}`),a.push(``),a.push(`🎮 Games`),a.push(`--------------`);for(let[e,t]of Object.entries(n.gamesPlayedByType)){let n=E[e]??e,r=D[e]??`🎮`;a.push(`${r} ${n}: ${t} ${t===1?`round`:`rounds`}`)}a.push(``),a.push(`📊 Performance`),a.push(`--------------`),a.push(`Largest Win: +$${t(n.largestWin)}`),a.push(`Largest Loss: -$${t(n.largestLoss)}`),a.push(`Win Rate: ${y().toFixed(1)}%`),a.push(``);let o=r===`bankrupt`?`💀 Bankrupt`:`✅ Cashed out`;return a.push(`${o} after ${T(i)}.`),a.join(`
`)}function k(e){return new Promise(t=>setTimeout(t,e))}function A(e,t,n,r,i){let a=performance.now();function o(s){let c=s-a,l=Math.min(c/r,1),u=1-(1-l)**3;e.textContent=i(t+(n-t)*u),l<1&&requestAnimationFrame(o)}requestAnimationFrame(o)}function j(e){b(),o(),m();let n=l(),r=_(),i=e===`bankrupt`?`Bankrupt`:`Cashed Out`,a=e===`bankrupt`?`You've lost your entire bankroll.`:`You walked away with your winnings.`,s=document.createElement(`div`);s.className=`modal-backdrop`,s.innerHTML=`
    <div class="modal-box">
      <h1>${i}</h1>
      <p>${a}</p>

      <ul class="summary-list">
        <li>Starting bankroll: $${t(r.startingBankroll)}</li>
        <li>Final bankroll: $${t(n.currentBankroll)}</li>
        <li>Peak bankroll: $${t(r.peakBankroll)}</li>
        <li>Total bets: ${r.totalBets}</li>
        <li>Win rate: ${y().toFixed(1)}%</li>
        <li>Longest win streak: ${r.longestWinStreak}</li>
        <li>Time played: ${T(x())}</li>
      </ul>

      <button type="button" id="share-button" class="secondary-button">Copy Summary</button>
      <button type="button" id="play-again-button" class="primary-button">Play Again</button>
    </div>
  `,document.body.appendChild(s),document.body.style.overflow=`hidden`;let c=s.querySelector(`#share-button`);c?.addEventListener(`click`,async()=>{let t=O(n,r,e,x());try{await navigator.clipboard.writeText(t),c&&(c.textContent=`Copied!`,await k(1500),c.textContent=`Copy Summary`)}catch{c&&(c.textContent=`Copy failed`)}}),s.querySelector(`#play-again-button`)?.addEventListener(`click`,()=>{location.reload()})}function M(e,t){let n=Number(e);return e.trim()===``||!Number.isFinite(n)?{valid:!1,message:`Enter a valid bet amount.`}:n<=0?{valid:!1,message:`Bet must be greater than $0.`}:n>t?{valid:!1,message:`You can't bet more than your bankroll.`}:{valid:!0,message:``}}function N(){let n=document.querySelector(`#app`);if(!n)return;n.innerHTML=`
    <main class="page">
      <div class="bankroll-card">
        <span class="bankroll-label">Current Bankroll</span>
        <span class="bankroll-value" id="bankroll-display">$${t(l().currentBankroll)}</span>
      </div>

      <h1>Coin Flip</h1>

      <label for="bet-amount">Bet amount</label>
      <input type="number" id="bet-amount" min="0.01" step="0.01" value="10" />
      <span id="bet-error" class="field-error" role="alert"></span>

      <div class="coin-wrapper">
        <div class="coin" id="coin" data-face="heads">H</div>
      </div>

      <div class="choice-buttons">
        <button type="button" data-choice="heads" class="choice-button selected">Heads</button>
        <button type="button" data-choice="tails" class="choice-button">Tails</button>
      </div>

      <button type="button" id="flip-button" class="primary-button">Flip</button>
      <button type="button" id="cash-out-button" class="secondary-button">Cash Out</button>
      <button type="button" id="back-to-hub-button" class="secondary-button">Back to Hub</button>

      <p id="result-message" class="result-message" role="status"></p>
    </main>
  `;let r=`heads`,i=document.querySelector(`#bet-amount`),a=document.querySelector(`#flip-button`),o=document.querySelector(`#bankroll-display`),s=document.querySelector(`#result-message`),c=document.querySelectorAll(`.choice-button`),d=document.querySelector(`#cash-out-button`),f=document.querySelector(`#back-to-hub-button`),p=document.querySelector(`#bet-error`),m=document.querySelector(`#coin`);function h(){let e=M(i?.value??``,l().currentBankroll);a&&(a.disabled=!e.valid),p&&(p.textContent=e.message)}i?.addEventListener(`input`,h),h(),c.forEach(e=>{e.addEventListener(`click`,()=>{r=e.dataset.choice,c.forEach(e=>e.classList.remove(`selected`)),e.classList.add(`selected`)})}),d?.addEventListener(`click`,()=>{j(`cashOut`)}),f?.addEventListener(`click`,Q);function g(e){a&&(a.disabled=e),c.forEach(t=>t.disabled=e)}a?.addEventListener(`click`,async()=>{if(!M(i?.value??``,l().currentBankroll).valid)return;let n=w(e(Number(i?.value)),r);g(!0),s&&(s.textContent=``),m?.classList.remove(`spinning`),m?.offsetWidth,m?.classList.add(`spinning`);let a=window.setInterval(()=>{if(!m)return;let e=m.dataset.face===`heads`?`tails`:`heads`;m.dataset.face=e,m.textContent=e===`heads`?`H`:`T`},120);await k(800),clearInterval(a),m&&(m.dataset.face=n.outcome,m.textContent=n.outcome===`heads`?`H`:`T`);let c=l().currentBankroll;u(n.netChange),v({game:`coinFlip`,bet:n.bet,netChange:n.netChange,won:n.won},l().currentBankroll);let d=l();if(o&&A(o,c,d.currentBankroll,500,t),s&&(s.textContent=n.won?`It was ${n.outcome}! You won $${t(n.netChange)}.`:`It was ${n.outcome}. You lost $${t(n.bet)}.`),d.currentBankroll<=0){j(`bankrupt`);return}g(!1),h()})}function P(e,t){return t===`under`?e:100-e}function F(e){return 99/e}function I(t,n,r){if(!Number.isFinite(t)||t<=0)throw Error(`bet must be a positive, finite number.`);if(n<2||n>98)throw Error(`target must be between 2 and 98.`);let i=S()*100,a=r===`under`?i<n:i>n,o=F(P(n,r)),s=a?e(t*o):0;return{bet:t,target:n,direction:r,roll:i,won:a,multiplier:o,payout:s,netChange:a?e(s-t):-t}}function L(){let n=document.querySelector(`#app`);if(!n)return;let r=l(),i=`under`;n.innerHTML=`
    <main class="page">
      <div class="bankroll-card">
        <span class="bankroll-label">Current Bankroll</span>
        <span class="bankroll-value" id="bankroll-display">$${t(r.currentBankroll)}</span>
      </div>

      <h1>Dice</h1>

      <label for="bet-amount">Bet amount</label>
      <input type="number" id="bet-amount" min="0.01" step="0.01" value="10" />
      <span id="bet-error" class="field-error" role="alert"></span>

      <div class="choice-buttons">
        <button type="button" data-direction="under" class="choice-button selected">Roll Under</button>
        <button type="button" data-direction="over" class="choice-button">Roll Over</button>
      </div>

      <label for="target-slider">Target: <span id="target-value">50</span></label>
      <input
        type="range"
        id="target-slider"
        min="2"
        max="98"
        value="50"
      />

      <div class="roll-display" id="roll-display">-</div>

      <p class="dice-preview">
        Win chance: <span id="win-chance">49%</span> &middot;
        Multiplier: <span id="multiplier">2.02x</span>
      </p>

      <button type="button" id="roll-button" class="primary-button">Roll</button>
      <button type="button" id="cash-out-button" class="secondary-button">Cash Out</button>
      <button type="button" id="back-to-hub-button" class="secondary-button">Back to Hub</button>

      <p id="result-message" class="result-message" role="status"></p>
    </main>
  `;let a=document.querySelector(`#bet-amount`),o=document.querySelector(`#target-slider`),s=document.querySelector(`#target-value`),c=document.querySelector(`#win-chance`),d=document.querySelector(`#multiplier`),f=document.querySelector(`#roll-button`),p=document.querySelector(`#bankroll-display`),m=document.querySelector(`#result-message`),h=document.querySelectorAll(`.choice-button`),g=document.querySelector(`#bet-error`),_=document.querySelector(`#roll-display`);function y(){let e=M(a?.value??``,l().currentBankroll);f&&(f.disabled=!e.valid),g&&(g.textContent=e.message)}a?.addEventListener(`input`,y),y();function b(){let e=Number(o?.value??50),t=P(e,i),n=F(t);s&&(s.textContent=String(e)),c&&(c.textContent=`${t.toFixed(0)}%`),d&&(d.textContent=`${n.toFixed(2)}x`)}h.forEach(e=>{e.addEventListener(`click`,()=>{i=e.dataset.direction,h.forEach(e=>e.classList.remove(`selected`)),e.classList.add(`selected`),b()})}),o?.addEventListener(`input`,b),b();function x(e){f&&(f.disabled=e),o&&(o.disabled=e),h.forEach(t=>t.disabled=e)}f?.addEventListener(`click`,async()=>{if(!M(a?.value??``,l().currentBankroll).valid)return;let n=I(e(Number(a?.value)),Number(o?.value),i);x(!0),m&&(m.textContent=``),_&&_.classList.remove(`win`,`loss`);let r=window.setInterval(()=>{if(!_)return;let e=Math.random()*100;_.textContent=e.toFixed(2)},60);await k(800),clearInterval(r),_&&(_.textContent=n.roll.toFixed(2),_.classList.add(n.won?`win`:`loss`));let s=l().currentBankroll;u(n.netChange),v({game:`dice`,bet:n.bet,netChange:n.netChange,won:n.won},l().currentBankroll);let c=l();if(p&&A(p,s,c.currentBankroll,500,t),m&&(m.textContent=n.won?`Rolled ${n.roll.toFixed(2)}. You won $${t(n.netChange)}.`:`Rolled ${n.roll.toFixed(2)}. You lost $${t(n.bet)}.`),c.currentBankroll<=0){j(`bankrupt`);return}x(!1),y()}),document.querySelector(`#cash-out-button`)?.addEventListener(`click`,()=>j(`cashOut`)),document.querySelector(`#back-to-hub-button`)?.addEventListener(`click`,Q)}var R=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]),z=new Set([1,4,7,10,13,16,19,22,25,28,31,34]),B=new Set([2,5,8,11,14,17,20,23,26,29,32,35]),V=new Set([3,6,9,12,15,18,21,24,27,30,33,36]);function H(e){return e===0?`green`:R.has(e)?`red`:`black`}function U(e){switch(e){case`straight`:return 35;case`dozen1`:case`dozen2`:case`dozen3`:case`column1`:case`column2`:case`column3`:return 2;default:return 1}}function W(e,t){switch(e.type){case`straight`:return e.number===t;case`red`:return H(t)===`red`;case`black`:return H(t)===`black`;case`odd`:return t!==0&&t%2==1;case`even`:return t!==0&&t%2==0;case`low`:return t>=1&&t<=18;case`high`:return t>=19&&t<=36;case`dozen1`:return t>=1&&t<=12;case`dozen2`:return t>=13&&t<=24;case`dozen3`:return t>=25&&t<=36;case`column1`:return z.has(t);case`column2`:return B.has(t);case`column3`:return V.has(t)}}function G(e,t){let n=W(e,t),r=U(e.type);return{...e,won:n,payoutMultiplier:r,payout:n?e.amount*(r+1):0,netChange:n?e.amount*r:-e.amount}}function K(e){if(e.length===0)throw Error(`At least one bet is required to spin.`);for(let t of e){if(!Number.isFinite(t.amount)||t.amount<=0)throw Error(`Every bet amount must be a positive, finite number.`);if(t.type===`straight`&&(t.number===void 0||t.number<0||t.number>36))throw Error(`Straight bets require a number between 0 and 36.`)}let t=Math.floor(S()*37),n=H(t),r=e.map(e=>G(e,t));return{winningNumber:t,color:n,bets:r,totalBet:e.reduce((e,t)=>e+t.amount,0),netChange:r.reduce((e,t)=>e+t.netChange,0)}}var q=[{type:`red`,label:`Red`},{type:`black`,label:`Black`},{type:`odd`,label:`Odd`},{type:`even`,label:`Even`},{type:`low`,label:`1–18`},{type:`high`,label:`19–36`}],J=[{type:`dozen1`,label:`1st Dozen`},{type:`dozen2`,label:`2nd Dozen`},{type:`dozen3`,label:`3rd Dozen`}],Y=[{type:`column1`,label:`2:1`},{type:`column2`,label:`2:1`},{type:`column3`,label:`2:1`}];function X(e,t){return e===`straight`?`straight-${t}`:e}function Z(){let n=document.querySelector(`#app`);if(!n)return;let r=l(),i=new Map,a=Array.from({length:36},(e,t)=>t+1).map(e=>`<button type="button" class="roulette-number roulette-${H(e)}" data-key="${X(`straight`,e)}" data-number="${e}">${e}</button>`).join(``),o=Y.map(e=>`<button type="button" class="column-bet" data-key="${X(e.type)}" data-bet-type="${e.type}">${e.label}</button>`).join(``),s=J.map(e=>`<button type="button" class="dozen-bet" data-key="${X(e.type)}" data-bet-type="${e.type}">${e.label}</button>`).join(``),c=q.map(e=>`<button type="button" class="outside-bet" data-key="${X(e.type)}" data-bet-type="${e.type}">${e.label}</button>`).join(``);n.innerHTML=`
    <main class="page roulette-page">
      <div class="bankroll-card">
        <span class="bankroll-label">Current Bankroll</span>
        <span class="bankroll-value" id="bankroll-display">$${t(r.currentBankroll)}</span>
      </div>

      <h1>Roulette</h1>

      <label for="chip-amount">Chip amount</label>
      <input type="number" id="chip-amount" min="0.01" step="0.01" value="5" />
      <small>Right-click a bet to remove one chip from it</small>

      <div class="spin-display" id="spin-display">–</div>
      <p id="result-message" class="result-message" role="status"></p>

      <div id="betting-area">
        <button type="button" class="roulette-number roulette-green zero-bet" data-key="${X(`straight`,0)}" data-number="0">0</button>

        <div class="roulette-grid">${a}</div>
        <div class="column-bets-row">${o}</div>
        <div class="dozens-row">${s}</div>
        <div class="outside-bets-grid">${c}</div>
      </div>

      
    </main>

    <div class="action-bar">
      <div class="action-bar-inner">
        <div class="action-bar-status">
          <span id="total-wagered">Total wagered: $0.00</span>
          <span id="bet-error" class="field-error"></span>
        </div>
        <div class="action-bar-buttons">
          <button type="button" id="clear-bets-button" class="secondary-button">Clear</button>
          <button type="button" id="spin-button" class="primary-button" disabled>Spin</button>
        </div>
        <div class="action-bar-buttons">
          <button type="button" id="cash-out-button" class="secondary-button">Cash Out</button>
          <button type="button" id="back-to-hub-button" class="secondary-button">Back to Hub</button>
        </div>
      </div>
    </div>
  `;let d=document.querySelectorAll(`[data-key]`),f=document.querySelector(`#chip-amount`),p=document.querySelector(`#total-wagered`),m=document.querySelector(`#bet-error`),h=document.querySelector(`#spin-button`),g=document.querySelector(`#clear-bets-button`),_=document.querySelector(`#betting-area`),y=document.querySelector(`#spin-display`),b=document.querySelector(`#bankroll-display`),x=document.querySelector(`#result-message`);function S(){let e=0;for(let t of i.values())e+=t.amount;return e}function C(){let e=S(),n=l().currentBankroll;p&&(p.textContent=`Total wagered: $${t(e)}`),d.forEach(e=>{let n=e.dataset.key??``,r=i.get(n);e.classList.toggle(`has-bet`,!!r);let a=e.querySelector(`.bet-badge`);r?(a||(a=document.createElement(`span`),a.className=`bet-badge`,e.appendChild(a)),a.textContent=`$${t(r.amount)}`):a&&a.remove()}),m&&(m.textContent=e>n?`Total bets exceed your bankroll.`:``),h&&(h.disabled=i.size===0||e>n||e<=0)}function w(t,n){let r=Number(f?.value);if(!Number.isFinite(r)||r<=0)return;let a=X(t,n),o=i.get(a),s=S(),c=l().currentBankroll;if(s+r>c){T();return}o?o.amount=e(o.amount+r):i.set(a,{type:t,amount:r,number:n}),C()}function T(){m&&(m.textContent=`That exceeds your bankroll.`);let e=document.querySelector(`.action-bar-status`);e?.classList.remove(`shake`),e?.offsetWidth,e?.classList.add(`shake`)}function E(t,n){let r=Number(f?.value);if(!Number.isFinite(r)||r<=0)return;let a=X(t,n),o=i.get(a);o&&(o.amount=e(o.amount-r),o.amount<=0&&i.delete(a),C())}d.forEach(e=>{e.addEventListener(`click`,()=>{w(e.dataset.betType??`straight`,e.dataset.number===void 0?void 0:Number(e.dataset.number))}),e.addEventListener(`contextmenu`,t=>{t.preventDefault(),E(e.dataset.betType??`straight`,e.dataset.number===void 0?void 0:Number(e.dataset.number))})}),g?.addEventListener(`click`,()=>{i.clear(),C()}),document.querySelector(`#back-to-hub-button`)?.addEventListener(`click`,Q);function D(e){_?.classList.toggle(`disabled`,e),h&&(h.disabled=e)}h?.addEventListener(`click`,async()=>{let e=Array.from(i.values());if(e.length===0)return;let n=S(),r=M(String(n),l().currentBankroll);if(!r.valid){m&&(m.textContent=r.message);return}let a=K(e);D(!0),x&&(x.textContent=``),y&&(y.className=`spin-display`);let o=window.setInterval(()=>{if(!y)return;let e=Math.floor(Math.random()*37);y.textContent=String(e),y.className=`spin-display roulette-${H(e)}`},80);await k(1200),clearInterval(o),y&&(y.textContent=String(a.winningNumber),y.className=`spin-display roulette-${a.color}`);let s=l().currentBankroll;u(a.netChange),v({game:`roulette`,bet:a.totalBet,netChange:a.netChange,won:a.netChange>0},l().currentBankroll);let c=l();if(b&&A(b,s,c.currentBankroll,500,e=>`$${t(e)}`),x&&(x.textContent=a.netChange>0?`${a.winningNumber} (${a.color}). You won $${t(a.netChange)}!`:`${a.winningNumber} (${a.color}). You lost $${t(Math.abs(a.netChange))}.`),c.currentBankroll<=0){j(`bankrupt`);return}i.clear(),C(),D(!1)}),document.querySelector(`#cash-out-button`)?.addEventListener(`click`,()=>j(`cashOut`)),C()}function Q(){let e=document.querySelector(`#app`);e&&(e.innerHTML=`
    <main class="page">
      <div class="bankroll-card">
        <span class="bankroll-label">Current Bankroll</span>
        <span class="bankroll-value" id="bankroll-display">$${t(l().currentBankroll)}</span>
      </div>

      <h1>Choose a Game</h1>

      <div class="game-list">
        <button type="button" id="play-coin-flip" class="game-card">Coin Flip</button>
        <button type="button" id="play-dice" class="game-card">Dice</button>
        <button type="button" id="play-roulette" class="game-card">Roulette</button>
      </div>

      <button type="button" id="cash-out-button" class="secondary-button">Cash Out</button>
    </main>
  `,document.querySelector(`#play-coin-flip`)?.addEventListener(`click`,N),document.querySelector(`#play-dice`)?.addEventListener(`click`,L),document.querySelector(`#cash-out-button`)?.addEventListener(`click`,()=>j(`cashOut`)),document.querySelector(`#play-roulette`)?.addEventListener(`click`,Z))}var $=a(),ee=p();if($&&ee)Q();else{o(),m();let e=document.querySelector(`#bankroll-form`),t=document.querySelector(`#start-button`),r=document.querySelector(`#custom-amount`),i=document.querySelector(`#custom-amount-error`),a=document.querySelector(`#theme-toggle`),s=window.matchMedia(`(prefers-color-scheme: dark)`),l=document.querySelector(`input[name="bankroll"][value="custom"]`);function u(){let e=localStorage.getItem(`theme`);return e===`light`||e===`dark`?e:`system`}function d(e){return e===`system`?s.matches?`dark`:`light`:e}let f={light:`☀️`,dark:`🌙`,system:`🖥️`};function p(e){localStorage.setItem(`theme`,e),d(e)===`dark`?document.documentElement.setAttribute(`data-theme`,`dark`):document.documentElement.removeAttribute(`data-theme`),a&&(a.textContent=f[e],a.setAttribute(`aria-label`,`Theme: ${e}. Click to change.`))}function h(e){return e===`light`?`dark`:e===`dark`?`system`:`light`}a?.addEventListener(`click`,()=>{p(h(u()))}),s.addEventListener(`change`,()=>{u()===`system`&&p(`system`)}),p(u());function _(){return e?.querySelector(`input[name="bankroll"]:checked`)?.value===`custom`}function v(){let e=Number(r?.value);return Number.isFinite(e)&&e>0&&e<=999999999999}function y(){if(!t)return;let e=_()&&!v();t.disabled=e,t.title=e?`Enter a whole number greater than 0 to continue`:``,i&&(i.textContent=e?`Please enter a whole number between 1 and ${n.toLocaleString()}.`:``)}r?.addEventListener(`input`,()=>{l&&(l.checked=!0),y()}),e?.addEventListener(`change`,()=>{!_()&&r&&(r.value=``),y()}),y(),e?.addEventListener(`submit`,t=>{if(t.preventDefault(),_()&&!v())return;let n=new FormData(e),r=n.get(`bankroll`),i=Number(r===`custom`?n.get(`custom-amount`):r);c(i),g(i),Q()})}