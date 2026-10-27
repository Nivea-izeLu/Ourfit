import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.js";
import { f as d, h as n } from "./p-BoK0Zxin-Ci9S2m7d.js";
import { t as d$1 } from "./p-ZjP4CjeZ-BnW-oeAv.js";
//#region node_modules/@ionic/core/components/p-BXD1texH.js
/*!
* (C) Ionic http://ionicframework.com - MIT License
*/
var p_BXD1texH_exports = /* @__PURE__ */ __exportAll({
	MENU_BACK_BUTTON_PRIORITY: () => 99,
	OVERLAY_BACK_BUTTON_PRIORITY: () => 100,
	blockHardwareBackButton: () => i,
	shouldUseCloseWatcher: () => o,
	startHardwareBackButton: () => r
});
var o = () => n.get("experimentalCloseWatcher", !1) && void 0 !== d$1 && "CloseWatcher" in d$1;
var i = () => {
	document.addEventListener("backbutton", (() => {}));
};
var r = () => {
	const e = document;
	let i = !1;
	const r = () => {
		if (i) return;
		let t = 0, o = [];
		const r = new CustomEvent("ionBackButton", {
			bubbles: !1,
			detail: { register(e, n) {
				o.push({
					priority: e,
					handler: n,
					id: t++
				});
			} }
		});
		e.dispatchEvent(r);
		const a = () => {
			if (o.length > 0) {
				let t = {
					priority: Number.MIN_SAFE_INTEGER,
					handler: () => {},
					id: -1
				};
				o.forEach(((e) => {
					e.priority >= t.priority && (t = e);
				})), i = !0, o = o.filter(((e) => e.id !== t.id)), (async (t) => {
					try {
						if (t?.handler) {
							const e = t.handler(a);
							null != e && await e;
						}
					} catch (t) {
						d("[ion-app] - Exception in startHardwareBackButton:", t);
					}
				})(t).then((() => i = !1));
			}
		};
		a();
	};
	if (o()) {
		let e;
		const n = () => {
			e?.destroy(), e = new d$1.CloseWatcher(), e.onclose = () => {
				r(), n();
			};
		};
		n();
	} else e.addEventListener("backbutton", r);
};
//#endregion
export { p_BXD1texH_exports as n, o as t };
