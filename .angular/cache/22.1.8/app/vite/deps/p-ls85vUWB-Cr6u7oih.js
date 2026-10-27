import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.js";
import { f as r, n as M } from "./p--8XqAiDn-C2FgWmgZ.js";
//#region node_modules/@ionic/core/components/p-ls85vUWB.js
/*!
* (C) Ionic http://ionicframework.com - MIT License
*/
var p_ls85vUWB_exports = /* @__PURE__ */ __exportAll({ mdTransitionAnimation: () => o });
var o = (o, r$1) => {
	const a = "40px", n = "back" === r$1.direction, s = r$1.leavingEl, e = M(r$1.enteringEl), c = e.querySelector("ion-toolbar"), p = r();
	if (p.addElement(e).fill("both").beforeRemoveClass("ion-page-invisible"), n ? p.duration((r$1.duration ?? 0) || 200).easing("cubic-bezier(0.47,0,0.745,0.715)") : p.duration((r$1.duration ?? 0) || 280).easing("cubic-bezier(0.36,0.66,0.04,1)").fromTo("transform", `translateY(${a})`, "translateY(0px)").fromTo("opacity", .01, 1), c) {
		const i = r();
		i.addElement(c), p.addAnimation(i);
	}
	if (s && n) {
		p.duration((r$1.duration ?? 0) || 200).easing("cubic-bezier(0.47,0,0.745,0.715)");
		const o = r();
		o.addElement(M(s)).onFinish(((t) => {
			1 === t && o.elements.length > 0 && o.elements[0].style.setProperty("display", "none");
		})).fromTo("transform", "translateY(0px)", `translateY(${a})`).fromTo("opacity", 1, 0), p.addAnimation(o);
	}
	return p;
};
//#endregion
export { p_ls85vUWB_exports as n, o as t };
