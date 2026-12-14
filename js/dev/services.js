import "./main.min.js";
import "./callback.min.js";
import "./common.min.js";
// src/components/sections/servicelist/servicelist.js
var el = (tag, className, text) => {
	const node = document.createElement(tag);
	if (className) node.className = className;
	if (text) node.textContent = text;
	return node;
};
var deco = (className) => {
	const node = el("span", className);
	node.setAttribute("aria-hidden", "true");
	return node;
};
function servicelist() {
	document.querySelectorAll("[data-fls-servicelist]").forEach((root) => {
		const tabs = [...root.querySelectorAll(".servicelist__nav .servicelist__tab")];
		const panels = [...root.querySelectorAll(".servicelist__panel")];
		const groups = [...root.querySelectorAll(".servicelist__nav .servicelist__group")];
		if (!tabs.length) return;
		const mobile = window.matchMedia("(max-width: 991.98px)");
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
		const chooseWrap = root.querySelector(".servicelist__choose");
		let current = "";
		groups.forEach((group) => {
			const count = group.querySelectorAll(".servicelist__tab").length;
			const counter = group.querySelector(".servicelist__count");
			if (counter) counter.textContent = `(${count})`;
		});
		const syncMobileState = () => {
			if (!chooseWrap) return;
			chooseWrap.dataset.hasSelection = current ? "true" : "false";
		};
		const select = (slug, options = {}) => {
			const { update = false, scroll = false, openGroup = true } = options;
			const tab = tabs.find((t) => t.dataset.slug === slug) || null;
			if (!tab) {
				current = "";
				tabs.forEach((t) => {
					t.classList.remove("--active");
					t.removeAttribute("aria-current");
				});
				panels.forEach((panel) => {
					panel.hidden = false;
				});
				syncMobileState();
				return;
			}
			current = tab.dataset.slug;
			const panelId = `service-${current}`;
			tabs.forEach((t) => {
				const active = t === tab;
				t.classList.toggle("--active", active);
				active ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current");
			});
			panels.forEach((panel) => {
				panel.hidden = panel.id !== panelId;
			});
			if (openGroup) {
				const group = tab.closest("details");
				if (group) group.open = true;
			}
			syncMobileState();
			if (update) history.replaceState(null, "", `#${current}`);
			if (scroll && mobile.matches) document.getElementById(panelId)?.scrollIntoView({
				behavior: reduced.matches ? "auto" : "smooth",
				block: "start"
			});
		};
		const sheet = root.querySelector(".servicelist__sheet");
		if (sheet) {
			const body = sheet.querySelector(".servicelist__sheet-body");
			const title = sheet.querySelector(".servicelist__sheet-title");
			const back = sheet.querySelector(".servicelist__sheet-back");
			const close = sheet.querySelector(".servicelist__sheet-close");
			const choose = root.querySelector(".servicelist__choose-button");
			const triggerButtons = [
				choose,
				...root.querySelectorAll(".servicelist__change"),
				...root.querySelectorAll(".servicelist__choose-another")
			].filter(Boolean);
			let sheetView = "categories";
			let lastTrigger = null;
			const data = groups.map((group) => ({
				title: group.querySelector(".servicelist__group-title").textContent.trim(),
				icon: [...group.querySelector(".servicelist__summary").classList].find((c) => c.startsWith("--icon-")) || "",
				items: [...group.querySelectorAll(".servicelist__tab")].map((t) => ({
					slug: t.dataset.slug,
					name: t.textContent.trim()
				}))
			}));
			const closeSheet = () => {
				sheet.close();
				(lastTrigger || choose)?.focus();
			};
			const render = (list) => {
				body.replaceChildren(list);
				body.scrollTop = 0;
				body.querySelector("button")?.focus();
			};
			const showItems = (category) => {
				sheetView = "items";
				title.textContent = category.title;
				back.setAttribute("aria-label", "Back to categories");
				const list = el("ul", "servicelist__sheet-list");
				category.items.forEach((item) => {
					const active = item.slug === current;
					const row = el("button", `servicelist__sheet-row servicelist__sheet-row--item${active ? " --active" : ""}`, item.name);
					row.type = "button";
					if (active) row.setAttribute("aria-current", "true");
					row.addEventListener("click", () => {
						sheet.close();
						select(item.slug, {
							update: true,
							scroll: true,
							openGroup: true
						});
					});
					const li = el("li");
					li.append(row);
					list.append(li);
				});
				render(list);
			};
			const showCategories = () => {
				sheetView = "categories";
				title.textContent = "Category";
				back.setAttribute("aria-label", "Close menu");
				const list = el("ul", "servicelist__sheet-list");
				const currentCategory = current ? data.find((g) => g.items.some((i) => i.slug === current)) : null;
				data.forEach((category) => {
					const row = el("button", `servicelist__sheet-row${category === currentCategory ? " --active" : ""}`);
					row.type = "button";
					row.append(deco(`servicelist__sheet-icon ${category.icon}`), el("span", "servicelist__sheet-name", category.title), el("span", "servicelist__sheet-count", `(${category.items.length})`), deco("servicelist__sheet-chevron"));
					row.addEventListener("click", () => showItems(category));
					const li = el("li");
					li.append(row);
					list.append(li);
				});
				render(list);
			};
			triggerButtons.forEach((btn) => {
				btn.addEventListener("click", () => {
					lastTrigger = btn;
					showCategories();
					sheet.showModal();
				});
			});
			back.addEventListener("click", () => {
				if (sheetView === "items") showCategories();
				else closeSheet();
			});
			close.addEventListener("click", closeSheet);
			mobile.addEventListener("change", (e) => {
				if (!e.matches && sheet.open) closeSheet();
			});
		}
		tabs.forEach((tab) => {
			tab.addEventListener("click", () => select(tab.dataset.slug, {
				update: true,
				scroll: true,
				openGroup: true
			}));
		});
		window.addEventListener("hashchange", () => select(location.hash.slice(1), { openGroup: true }));
		const initialHash = location.hash.slice(1);
		select(initialHash, { openGroup: Boolean(initialHash) });
	});
}
window.addEventListener("load", servicelist);
