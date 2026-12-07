import { MARKET_CAP, VOLUME } from "./labels.ts";

// The widget's frame, filled once data arrives: coin tabs, the coin, its price, the chart, period tabs, the footer.
export const SKELETON =
  '<div class="tb" id="tb"></div><div class="hd"><div class="ic" id="ic"></div><div><div class="nm" id="nm"></div>' +
  '<div class="sb" id="pr"></div></div></div><div class="px"><span class="big" id="big"></span><span class="pl" id="pl">' +
  '</span></div><div class="ch" id="ch"><svg id="sv"></svg><div class="dt" id="dt"><i></i></div><div class="tp" id="tp"></div>' +
  '<div class="ms" id="ms"></div></div><div class="tb rr" id="rr"></div><div class="ft"><span><span id="r0"></span>' +
  `<b id="lo"></b></span><span><span id="r1"></span><b id="hi"></b></span><span>${MARKET_CAP}<b id="mc"></b>` +
  `</span><span>${VOLUME}<b id="vo"></b></span></div>`;
