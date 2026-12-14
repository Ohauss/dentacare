import { c as gotoBlock } from "./common.min.js";
// src/components/forms/_functions.js
var formErrorCounter = 0;
var formValidate = {
	getErrors(form) {
		let error = 0;
		let formRequiredItems = form.querySelectorAll("[required]");
		if (formRequiredItems.length) formRequiredItems.forEach((formRequiredItem) => {
			if ((formRequiredItem.offsetParent !== null || formRequiredItem.tagName === "SELECT") && !formRequiredItem.disabled) error += this.validateInput(formRequiredItem);
		});
		return error;
	},
	validateInput(formRequiredItem) {
		let error = 0;
		if (formRequiredItem.type === "email") {
			formRequiredItem.value = formRequiredItem.value.replace(" ", "");
			if (this.emailTest(formRequiredItem)) {
				this.addError(formRequiredItem);
				this.removeSuccess(formRequiredItem);
				error++;
			} else {
				this.removeError(formRequiredItem);
				this.addSuccess(formRequiredItem);
			}
		} else if (formRequiredItem.type === "checkbox" && !formRequiredItem.checked) {
			this.addError(formRequiredItem);
			this.removeSuccess(formRequiredItem);
			error++;
		} else if (!formRequiredItem.value.trim()) {
			this.addError(formRequiredItem);
			this.removeSuccess(formRequiredItem);
			error++;
		} else {
			this.removeError(formRequiredItem);
			this.addSuccess(formRequiredItem);
		}
		return error;
	},
	addError(formRequiredItem) {
		formRequiredItem.classList.add("--form-error");
		formRequiredItem.parentElement.classList.add("--form-error");
		formRequiredItem.setAttribute("aria-invalid", "true");
		this.removeErrorText(formRequiredItem);
		if (formRequiredItem.dataset.flsFormErrtext) {
			const errorId = `fls-form-error-${++formErrorCounter}`;
			formRequiredItem.parentElement.insertAdjacentHTML("beforeend", `<div id="${errorId}" role="alert" data-fls-form-error>${formRequiredItem.dataset.flsFormErrtext}</div>`);
			formRequiredItem.setAttribute("aria-describedby", [formRequiredItem.getAttribute("aria-describedby"), errorId].filter(Boolean).join(" "));
		}
	},
	removeErrorText(formRequiredItem) {
		const describedBy = (formRequiredItem.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
		describedBy.filter((id) => id.startsWith("fls-form-error-")).forEach((id) => document.getElementById(id)?.remove());
		const otherIds = describedBy.filter((id) => !id.startsWith("fls-form-error-"));
		otherIds.length ? formRequiredItem.setAttribute("aria-describedby", otherIds.join(" ")) : formRequiredItem.removeAttribute("aria-describedby");
	},
	removeError(formRequiredItem) {
		formRequiredItem.classList.remove("--form-error");
		formRequiredItem.parentElement.classList.remove("--form-error");
		formRequiredItem.removeAttribute("aria-invalid");
		this.removeErrorText(formRequiredItem);
	},
	addSuccess(formRequiredItem) {
		formRequiredItem.classList.add("--form-success");
		formRequiredItem.parentElement.classList.add("--form-success");
	},
	removeSuccess(formRequiredItem) {
		formRequiredItem.classList.remove("--form-success");
		formRequiredItem.parentElement.classList.remove("--form-success");
	},
	removeFocus(formRequiredItem) {
		formRequiredItem.classList.remove("--form-focus");
		formRequiredItem.parentElement.classList.remove("--form-focus");
	},
	formClean(form) {
		form.reset();
		setTimeout(() => {
			let inputs = form.querySelectorAll("input,textarea");
			for (let index = 0; index < inputs.length; index++) {
				const el = inputs[index];
				formValidate.removeFocus(el);
				formValidate.removeSuccess(el);
				formValidate.removeError(el);
			}
			let checkboxes = form.querySelectorAll("input[type=\"checkbox\"]");
			if (checkboxes.length) checkboxes.forEach((checkbox) => {
				checkbox.checked = false;
			});
			if (window["flsSelect"]) {
				let selects = form.querySelectorAll("select[data-fls-select]");
				if (selects.length) selects.forEach((select) => {
					window["flsSelect"].selectBuild(select);
				});
			}
		}, 0);
	},
	emailTest(formRequiredItem) {
		return !/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,8})+$/.test(formRequiredItem.value);
	}
};
// src/components/forms/form/form.js
function formInit() {
	let isErrorFocus = false;
	function focusFirstError(form, preventScroll) {
		const errorField = Array.from(form.querySelectorAll("[aria-invalid=\"true\"]")).find((field) => field.offsetParent !== null);
		if (errorField) {
			isErrorFocus = true;
			errorField.focus({ preventScroll });
			isErrorFocus = false;
		}
	}
	function formSubmit() {
		const forms = document.forms;
		if (forms.length) for (const form of forms) {
			!form.hasAttribute("data-fls-form-novalidate") && form.setAttribute("novalidate", true);
			form.addEventListener("submit", function(e) {
				const form = e.target;
				formSubmitAction(form, e);
			});
			form.addEventListener("reset", function(e) {
				const form = e.target;
				formValidate.formClean(form);
			});
		}
		async function formSubmitAction(form, e) {
			if (formValidate.getErrors(form) === 0) {
				if (form.dataset.flsForm === "ajax") {
					e.preventDefault();
					const formAction = form.getAttribute("action") ? form.getAttribute("action").trim() : "#";
					const formMethod = form.getAttribute("method") ? form.getAttribute("method").trim() : "GET";
					const formData = new FormData(form);
					form.classList.add("--sending");
					const response = await fetch(formAction, {
						method: formMethod,
						body: formData
					});
					if (response.ok) {
						let responseResult = await response.json();
						form.classList.remove("--sending");
						formSent(form, responseResult);
					} else form.classList.remove("--sending");
				} else if (form.dataset.flsForm === "dev") {
					e.preventDefault();
					formSent(form);
				}
			} else {
				e.preventDefault();
				focusFirstError(form, form.hasAttribute("data-fls-form-gotoerr"));
				if (form.querySelector(".--form-error") && form.hasAttribute("data-fls-form-gotoerr")) {
					const formGoToErrorClass = form.dataset.flsFormGotoerr ? form.dataset.flsFormGotoerr : ".--form-error";
					gotoBlock(formGoToErrorClass);
				}
			}
		}
		function formSent(form, responseResult = ``) {
			document.dispatchEvent(new CustomEvent("formSent", { detail: { form } }));
			setTimeout(() => {
				if (window.flsPopup) {
					const popup = form.dataset.flsFormPopup;
					if (form.dataset.flsFormPopupMessage) document.querySelector(`[data-fls-popup="${popup}"] [data-fls-popup-content]`).insertAdjacentHTML("afterbegin", form.dataset.flsFormPopupMessage);
					popup && window.flsPopup.open(popup);
				}
			}, 0);
			formValidate.formClean(form);
		}
	}
	function formFieldsInit() {
		document.body.addEventListener("focusin", function(e) {
			const targetElement = e.target;
			if (targetElement.tagName === "INPUT" || targetElement.tagName === "TEXTAREA") {
				if (!targetElement.hasAttribute("data-fls-form-nofocus")) {
					targetElement.classList.add("--form-focus");
					targetElement.parentElement.classList.add("--form-focus");
				}
				targetElement.hasAttribute("data-fls-form-validatenow") && !isErrorFocus && formValidate.removeError(targetElement);
			}
		});
		document.body.addEventListener("focusout", function(e) {
			const targetElement = e.target;
			if (targetElement.tagName === "INPUT" || targetElement.tagName === "TEXTAREA") {
				if (!targetElement.hasAttribute("data-fls-form-nofocus")) {
					targetElement.classList.remove("--form-focus");
					targetElement.parentElement.classList.remove("--form-focus");
				}
				targetElement.hasAttribute("data-fls-form-validatenow") && formValidate.validateInput(targetElement);
			}
		});
	}
	formSubmit();
	formFieldsInit();
}
document.querySelector("[data-fls-form]") && window.addEventListener("load", formInit);
// src/components/custom/callback/callback.js
var DAYS_TO_SHOW = 8;
var LEAD_MINUTES = 30;
var STEP_MINUTES = 30;
var HOURS = {
	0: null,
	6: [9, 15]
};
var WEEKDAY_HOURS = [8, 20];
var DEFAULT_TIME = "13:00";
var PHONE_PREFIX = "+1 ";
var pad = (n) => String(n).padStart(2, "0");
var weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" });
var formatDayMonth = (date) => `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
var el = (tag, className, text) => {
	const node = document.createElement(tag);
	if (className) node.className = className;
	if (text) node.textContent = text;
	return node;
};
function slotsFor(date, now) {
	const hours = date.getDay() in HOURS ? HOURS[date.getDay()] : WEEKDAY_HOURS;
	if (!hours) return [];
	const earliest = date.toDateString() === now.toDateString() ? now.getHours() * 60 + now.getMinutes() + LEAD_MINUTES : 0;
	const slots = [];
	for (let m = hours[0] * 60; m <= hours[1] * 60 - STEP_MINUTES; m += STEP_MINUTES) if (m >= earliest) slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
	return slots;
}
function initCallbackPopup(popup) {
	const form = popup.querySelector("form");
	if (!form) return;
	const phone = form.querySelector(".callback__phone");
	const consent = form.querySelector(".callback__consent-input");
	const submit = form.querySelector(".callback__submit");
	const dates = form.querySelector(".callback__dates");
	const time = form.querySelector(".callback__select");
	if (!phone || !consent || !submit || !dates || !time) return;
	const syncSubmit = () => {
		const digits = phone.value.replace(/\D/g, "").length;
		submit.disabled = !(consent.checked && digits >= 10);
	};
	const renderTimes = (date) => {
		const slots = slotsFor(date, /* @__PURE__ */ new Date());
		const previous = time.value;
		time.replaceChildren(...slots.map((slot) => {
			const option = el("option", "", slot);
			option.value = slot;
			return option;
		}));
		time.value = slots.includes(previous) ? previous : slots.includes(DEFAULT_TIME) ? DEFAULT_TIME : slots[0] || "";
	};
	const renderDates = () => {
		const now = /* @__PURE__ */ new Date();
		const days = [];
		for (let i = 0; days.length < DAYS_TO_SHOW && i < 21; i++) {
			const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
			if (slotsFor(date, now).length) days.push(date);
		}
		const chosen = dates.querySelector("input:checked")?.value;
		dates.replaceChildren(...days.map((date, index) => {
			const value = date.toLocaleDateString("en-CA");
			const label = el("label", "callback__date");
			const input = el("input", "callback__date-input");
			input.type = "radio";
			input.name = `form[date][${popup.dataset.flsPopup}]`;
			input.value = value;
			input.checked = chosen ? chosen === value : index === 0;
			const face = el("span", "callback__date-face");
			face.append(el("strong", "", date.toDateString() === now.toDateString() ? "Today" : weekday.format(date)), el("small", "", formatDayMonth(date)));
			label.append(input, face);
			return label;
		}));
		const selected = dates.querySelector("input:checked") || dates.querySelector("input");
		if (!selected) return;
		selected.checked = true;
		renderTimes(/* @__PURE__ */ new Date(`${selected.value}T00:00:00`));
	};
	const resetForm = () => {
		phone.value = PHONE_PREFIX;
		consent.checked = false;
		renderDates();
		syncSubmit();
	};
	dates.addEventListener("change", (e) => {
		if (e.target.matches("input")) renderTimes(/* @__PURE__ */ new Date(`${e.target.value}T00:00:00`));
	});
	phone.addEventListener("input", syncSubmit);
	consent.addEventListener("change", syncSubmit);
	document.addEventListener("beforePopupOpen", (e) => {
		if (e.detail?.popup?.targetOpen?.element === popup) {
			renderDates();
			syncSubmit();
		}
	});
	document.addEventListener("formSent", (e) => {
		if (e.detail?.form && e.detail.form !== form) return;
		setTimeout(resetForm, 50);
	});
	renderDates();
	syncSubmit();
}
function callback() {
	const popups = [...document.querySelectorAll("[data-fls-popup=\"callback\"], [data-fls-popup=\"doctor-callback\"]")];
	if (!popups.length) return;
	popups.forEach(initCallbackPopup);
	const doctorPopup = document.querySelector("[data-fls-popup=\"doctor-callback\"]");
	if (doctorPopup) {
		const badge = doctorPopup.querySelector("[data-callback-doctor]");
		const hiddenInput = doctorPopup.querySelector("[data-callback-doctor-input]");
		document.addEventListener("click", (e) => {
			const trigger = e.target.closest("[data-fls-popup-link=\"doctor-callback\"]");
			if (!trigger) return;
			const doctorName = trigger.dataset.doctor || "";
			const doctorRole = trigger.dataset.doctorRole || "";
			if (hiddenInput) hiddenInput.value = doctorName;
			if (badge) {
				if (doctorName) {
					badge.hidden = false;
					badge.textContent = doctorRole ? `${doctorName} — ${doctorRole}` : doctorName;
				} else {
					badge.hidden = true;
					badge.textContent = "";
				}
			}
		});
	}
}
window.addEventListener("load", callback);
