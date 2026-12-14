import "./main.min.js";
import { a as dataMediaQueries, d as slideDown, l as isMobile, p as slideUp, s as getHash, u as setHash } from "./common.min.js";
/* empty css                */
import "./slider.min.js";
import "./callback.min.js";
/* empty css          */
/* empty css              */
// src/components/layout/tabs/tabs.js
function tabs() {
	const tabs = document.querySelectorAll("[data-fls-tabs]");
	let tabsActiveHash = [];
	if (tabs.length > 0) {
		const hash = getHash();
		if (hash && hash.startsWith("tab-")) tabsActiveHash = hash.replace("tab-", "").split("-");
		tabs.forEach((tabsBlock, index) => {
			tabsBlock.classList.add("--tab-init");
			tabsBlock.setAttribute("data-fls-tabs-index", index);
			tabsBlock.addEventListener("click", setTabsAction);
			initTabs(tabsBlock);
		});
		let mdQueriesArray = dataMediaQueries(tabs, "flsTabs");
		if (mdQueriesArray && mdQueriesArray.length) mdQueriesArray.forEach((mdQueriesItem) => {
			mdQueriesItem.matchMedia.addEventListener("change", function() {
				setTitlePosition(mdQueriesItem.itemsArray, mdQueriesItem.matchMedia);
			});
			setTitlePosition(mdQueriesItem.itemsArray, mdQueriesItem.matchMedia);
		});
	}
	function setTitlePosition(tabsMediaArray, matchMedia) {
		tabsMediaArray.forEach((tabsMediaItem) => {
			tabsMediaItem = tabsMediaItem.item;
			let tabsTitles = tabsMediaItem.querySelector("[data-fls-tabs-titles]");
			let tabsTitleItems = tabsMediaItem.querySelectorAll("[data-fls-tabs-title]");
			let tabsContent = tabsMediaItem.querySelector("[data-fls-tabs-body]");
			let tabsContentItems = tabsMediaItem.querySelectorAll("[data-fls-tabs-item]");
			tabsTitleItems = Array.from(tabsTitleItems).filter((item) => item.closest("[data-fls-tabs]") === tabsMediaItem);
			tabsContentItems = Array.from(tabsContentItems).filter((item) => item.closest("[data-fls-tabs]") === tabsMediaItem);
			tabsContentItems.forEach((tabsContentItem, index) => {
				if (matchMedia.matches) {
					tabsContent.append(tabsTitleItems[index]);
					tabsContent.append(tabsContentItem);
					tabsMediaItem.classList.add("--tab-spoller");
				} else {
					tabsTitles.append(tabsTitleItems[index]);
					tabsMediaItem.classList.remove("--tab-spoller");
				}
			});
		});
	}
	function initTabs(tabsBlock) {
		let tabsTitles = tabsBlock.querySelectorAll("[data-fls-tabs-titles]>*");
		let tabsContent = tabsBlock.querySelectorAll("[data-fls-tabs-body]>*");
		const tabsBlockIndex = tabsBlock.dataset.flsTabsIndex;
		const tabsActiveHashBlock = tabsActiveHash[0] == tabsBlockIndex;
		if (tabsActiveHashBlock) {
			const tabsActiveTitle = tabsBlock.querySelector("[data-fls-tabs-titles]>.--tab-active");
			tabsActiveTitle && tabsActiveTitle.classList.remove("--tab-active");
		}
		if (tabsContent.length) tabsContent.forEach((tabsContentItem, index) => {
			tabsTitles[index].setAttribute("data-fls-tabs-title", "");
			tabsContentItem.setAttribute("data-fls-tabs-item", "");
			if (tabsActiveHashBlock && index == tabsActiveHash[1]) tabsTitles[index].classList.add("--tab-active");
			tabsContentItem.hidden = !tabsTitles[index].classList.contains("--tab-active");
		});
	}
	function setTabsStatus(tabsBlock) {
		let tabsTitles = tabsBlock.querySelectorAll("[data-fls-tabs-title]");
		let tabsContent = tabsBlock.querySelectorAll("[data-fls-tabs-item]");
		const tabsBlockIndex = tabsBlock.dataset.flsTabsIndex;
		function isTabsAnamate(tabsBlock) {
			if (tabsBlock.hasAttribute("data-fls-tabs-animate")) return tabsBlock.dataset.flsTabsAnimate > 0 ? Number(tabsBlock.dataset.flsTabsAnimate) : 500;
		}
		const tabsBlockAnimate = isTabsAnamate(tabsBlock);
		if (tabsContent.length > 0) {
			const isHash = tabsBlock.hasAttribute("data-fls-tabs-hash");
			tabsContent = Array.from(tabsContent).filter((item) => item.closest("[data-fls-tabs]") === tabsBlock);
			tabsTitles = Array.from(tabsTitles).filter((item) => item.closest("[data-fls-tabs]") === tabsBlock);
			tabsContent.forEach((tabsContentItem, index) => {
				if (tabsTitles[index].classList.contains("--tab-active")) {
					if (tabsBlockAnimate) slideDown(tabsContentItem, tabsBlockAnimate);
					else tabsContentItem.hidden = false;
					if (isHash && !tabsContentItem.closest(".popup")) setHash(`tab-${tabsBlockIndex}-${index}`);
				} else if (tabsBlockAnimate) slideUp(tabsContentItem, tabsBlockAnimate);
				else tabsContentItem.hidden = true;
			});
		}
	}
	function setTabsAction(e) {
		const el = e.target;
		if (el.closest("[data-fls-tabs-title]")) {
			const tabTitle = el.closest("[data-fls-tabs-title]");
			const tabsBlock = tabTitle.closest("[data-fls-tabs]");
			if (!tabTitle.classList.contains("--tab-active") && !tabsBlock.querySelector(".--slide")) {
				let tabActiveTitle = tabsBlock.querySelectorAll("[data-fls-tabs-title].--tab-active");
				tabActiveTitle.length && (tabActiveTitle = Array.from(tabActiveTitle).filter((item) => item.closest("[data-fls-tabs]") === tabsBlock));
				tabActiveTitle.length && tabActiveTitle[0].classList.remove("--tab-active");
				tabTitle.classList.add("--tab-active");
				setTabsStatus(tabsBlock);
			}
			e.preventDefault();
		}
	}
}
window.addEventListener("load", tabs);
// src/components/sections/solutions/solutions.js
function mainTabs(block, blockIndex) {
	const list = block.querySelector("[data-fls-tabs-titles]");
	const body = block.querySelector("[data-fls-tabs-body]");
	if (!list || !body) return;
	const tabs = [...list.children];
	const panels = [...body.children];
	list.setAttribute("role", "tablist");
	tabs.forEach((tab, index) => {
		const id = `solutions-${blockIndex}-${index}`;
		tab.id = `${id}-tab`;
		tab.setAttribute("role", "tab");
		tab.setAttribute("aria-controls", `${id}-panel`);
		panels[index].id = `${id}-panel`;
		panels[index].setAttribute("role", "tabpanel");
		panels[index].setAttribute("aria-labelledby", `${id}-tab`);
	});
	const sync = () => tabs.forEach((tab) => {
		const active = tab.classList.contains("--tab-active");
		tab.setAttribute("aria-selected", String(active));
		tab.tabIndex = active ? 0 : -1;
	});
	new MutationObserver(sync).observe(list, {
		attributes: true,
		attributeFilter: ["class"],
		subtree: true
	});
	sync();
	list.addEventListener("keydown", (e) => {
		const current = tabs.indexOf(document.activeElement);
		if (current < 0) return;
		const target = {
			ArrowRight: current + 1,
			ArrowLeft: current - 1,
			Home: 0,
			End: tabs.length - 1
		}[e.key];
		if (target === void 0) return;
		e.preventDefault();
		const next = tabs[(target + tabs.length) % tabs.length];
		next.focus();
		next.click();
	});
}
function bookingCards(block, blockIndex) {
	block.querySelectorAll(".bookingcard").forEach((card, cardIndex) => {
		const list = card.querySelector(".bookingcard__modes");
		const modes = [...card.querySelectorAll(".bookingcard__mode")];
		const panels = [...card.querySelectorAll(".bookingcard__panel")];
		if (!list || modes.length !== panels.length) return;
		list.setAttribute("role", "tablist");
		const select = (index, focus = false) => {
			modes.forEach((mode, i) => {
				const active = i === index;
				mode.classList.toggle("--active", active);
				mode.setAttribute("aria-selected", String(active));
				mode.tabIndex = active ? 0 : -1;
				panels[i].hidden = !active;
			});
			if (focus) modes[index].focus();
		};
		modes.forEach((mode, i) => {
			const id = `bookingcard-${blockIndex}-${cardIndex}-${i}`;
			mode.id = `${id}-tab`;
			mode.setAttribute("role", "tab");
			mode.setAttribute("aria-controls", `${id}-panel`);
			panels[i].id = `${id}-panel`;
			panels[i].setAttribute("role", "tabpanel");
			panels[i].setAttribute("aria-labelledby", `${id}-tab`);
			mode.addEventListener("click", () => select(i));
		});
		list.addEventListener("keydown", (e) => {
			const current = modes.indexOf(document.activeElement);
			if (current < 0) return;
			const target = {
				ArrowRight: current + 1,
				ArrowLeft: current - 1,
				Home: 0,
				End: modes.length - 1
			}[e.key];
			if (target === void 0) return;
			e.preventDefault();
			select((target + modes.length) % modes.length, true);
		});
		select(0);
	});
}
function solutions() {
	const blocks = document.querySelectorAll("[data-fls-solutions]");
	if (!blocks.length) return;
	blocks.forEach((block, index) => {
		mainTabs(block, index);
		bookingCards(block, index);
	});
}
window.addEventListener("load", solutions);
// src/components/layout/beforeafter/beforeafter.js
var BeforeAfter = class {
	constructor(props) {
		let defaultConfig = {
			init: true,
			logging: true
		};
		this.config = Object.assign(defaultConfig, props);
		if (this.config.init) {
			const beforeAfterItems = document.querySelectorAll("[data-fls-beforeafter]");
			if (beforeAfterItems.length > 0) {
				this.setLogging(`Прокинувся, бачу елементів: ${beforeAfterItems.length}`);
				this.beforeAfterInit(beforeAfterItems);
			} else this.setLogging(`Прокинувся, не бачу елементів`);
		}
	}
	beforeAfterInit(beforeAfterItems) {
		beforeAfterItems.forEach((beforeAfter) => {
			if (beforeAfter) {
				this.beforeAfterClasses(beforeAfter);
				this.beforeAfterItemInit(beforeAfter);
			}
		});
	}
	beforeAfterClasses(beforeAfter) {
		beforeAfter.querySelector("[data-fls-beforeafter-arrow]");
		beforeAfter.addEventListener("mouseover", function(e) {
			const targetElement = e.target;
			if (!targetElement.hasAttribute("data-fls-beforeafter-arrow")) {
				if (targetElement.closest("[data-fls-beforeafter-before]")) {
					beforeAfter.classList.remove("-right");
					beforeAfter.classList.add("-left");
				} else {
					beforeAfter.classList.add("-right");
					beforeAfter.classList.remove("-left");
				}
			}
		});
		beforeAfter.addEventListener("mouseleave", function() {
			beforeAfter.classList.remove("-left");
			beforeAfter.classList.remove("-right");
		});
	}
	beforeAfterItemInit(beforeAfter) {
		const beforeAfterArrow = beforeAfter.querySelector("[data-fls-beforeafter-arrow]");
		const afterItem = beforeAfter.querySelector("[data-fls-beforeafter-after]");
		const beforeAfterArrowWidth = parseFloat(window.getComputedStyle(beforeAfterArrow).getPropertyValue("width"));
		let beforeAfterSizes = {};
		if (beforeAfterArrow) isMobile.any() ? beforeAfterArrow.addEventListener("touchstart", beforeAfterDrag) : beforeAfterArrow.addEventListener("mousedown", beforeAfterDrag);
		function beforeAfterDrag(e) {
			beforeAfterSizes = {
				width: beforeAfter.offsetWidth,
				left: beforeAfter.getBoundingClientRect().left - scrollX
			};
			if (isMobile.any()) {
				document.addEventListener("touchmove", beforeAfterArrowMove);
				document.addEventListener("touchend", function(e) {
					document.removeEventListener("touchmove", beforeAfterArrowMove);
				}, { once: true });
			} else {
				document.addEventListener("mousemove", beforeAfterArrowMove);
				document.addEventListener("mouseup", function(e) {
					document.removeEventListener("mousemove", beforeAfterArrowMove);
				}, { once: true });
			}
			document.addEventListener("dragstart", function(e) {
				e.preventDefault();
			}, { once: true });
		}
		function beforeAfterArrowMove(e) {
			const posLeft = e.type === "touchmove" ? e.touches[0].clientX - beforeAfterSizes.left : e.clientX - beforeAfterSizes.left;
			if (posLeft <= beforeAfterSizes.width && posLeft > 0) {
				const way = posLeft / beforeAfterSizes.width * 100;
				beforeAfterArrow.style.cssText = `left:calc(${way}% - ${beforeAfterArrowWidth}px)`;
				afterItem.style.cssText = `width: ${100 - way}%`;
			} else if (posLeft >= beforeAfterSizes.width) {
				beforeAfterArrow.style.cssText = `left: calc(100% - ${beforeAfterArrowWidth}px)`;
				afterItem.style.cssText = `width: 0%`;
			} else if (posLeft <= 0) {
				beforeAfterArrow.style.cssText = `left: 0%`;
				afterItem.style.cssText = `width: 100%`;
			}
		}
	}
	setLogging(message) {
		if (this.config.logging) {}
	}
};
new BeforeAfter({});
// src/components/custom/bookpop/bookpop.js
function bookpop() {
	const items = document.querySelectorAll("[data-fls-bookpop]");
	if (!items.length) return;
	const hover = window.matchMedia("(hover: hover)");
	items.forEach((item) => {
		const button = item.querySelector("[data-fls-bookpop-button]");
		if (!button) return;
		let timer;
		const isOpen = () => item.classList.contains("--bookpop-open");
		const open = () => {
			clearTimeout(timer);
			item.classList.add("--bookpop-open");
			button.setAttribute("aria-expanded", "true");
		};
		const close = () => {
			clearTimeout(timer);
			item.classList.remove("--bookpop-open");
			button.setAttribute("aria-expanded", "false");
		};
		item.addEventListener("mouseenter", () => {
			if (hover.matches) open();
		});
		item.addEventListener("mouseleave", () => {
			if (hover.matches) timer = setTimeout(close, 200);
		});
		button.addEventListener("click", () => {
			if (hover.matches) open();
			else isOpen() ? close() : open();
		});
		item.addEventListener("keydown", (e) => {
			if (e.key === "Escape" && isOpen()) {
				close();
				button.focus();
			}
		});
		document.addEventListener("click", (e) => {
			if (isOpen() && !item.contains(e.target)) close();
		});
		item.addEventListener("focusout", (e) => {
			if (!item.contains(e.relatedTarget) && !item.matches(":hover")) close();
		});
	});
}
window.addEventListener("load", bookpop);
