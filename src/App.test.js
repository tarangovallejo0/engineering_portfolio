import { act } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

global.IS_REACT_ACT_ENVIRONMENT = true;

describe("portfolio hash navigation", () => {
  let container;
  let root;
  const navigate = (hash) => {
    act(() => {
      window.history.replaceState(null, "", hash || "/");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    act(() => jest.runOnlyPendingTimers());
  };

  beforeEach(() => {
    jest.useFakeTimers();
    Element.prototype.scrollIntoView = jest.fn();
    window.history.replaceState(null, "", "/");
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    jest.useRealTimers();
  });

  test("opens all study fragments, focuses their sections, and restores existing home anchors", () => {
    act(() => root.render(<App />));
    const title = document.title;
    expect(container.querySelector('#system-model a[href="#engine-development"]')).not.toBeNull();
    navigate("#engine-development");
    expect(document.activeElement.id).toBe("ed-title");
    expect(container.querySelectorAll("main")).toHaveLength(1);
    expect(container.querySelectorAll(".site-nav")).toHaveLength(1);
    expect(container.querySelectorAll(".ed-slot")).toHaveLength(0);
    expect(container.textContent).not.toMatch(/figure pending/i);
    expect(container.querySelectorAll("img")).toHaveLength(12);
    expect(container.querySelectorAll('a[href="#system-model"]')).toHaveLength(2);
    for (const id of ["model", "acoustics", "verification", "intake", "validation"]) {
      expect(container.querySelector(`a[href="#engine-development/${id}"]`)).not.toBeNull();
      navigate(`#engine-development/${id}`);
      expect(document.activeElement.id).toBe(id);
      expect(document.title).toContain("Engine Development");
    }
    expect(container.querySelector('#validation a[href="#physical-validation"]')).not.toBeNull();
    for (const id of ["system-model", "physical-validation", "exhaust", "projects", "skills", "top"]) {
      navigate(`#${id}`);
      expect(document.activeElement.id).toBe(id);
      expect(container.querySelector(".ed-report")).toBeNull();
      expect(document.title).toBe(title);
    }
    const resumes = [...container.querySelectorAll('a[href$=".pdf?v=b27"]')];
    expect(resumes).toHaveLength(3);
    expect(resumes.every((link) => link.target === "_blank")).toBe(true);
  });

  test.each(["model", "acoustics", "verification", "intake", "validation"])("loads the initial %s study deep link", (id) => {
    window.history.replaceState(null, "", `/#engine-development/${id}`);
    act(() => root.render(<App />));
    act(() => jest.runOnlyPendingTimers());
    expect(document.activeElement.id).toBe(id);
    expect(container.querySelectorAll('a[href="#system-model"]')).toHaveLength(2);
    expect(document.title).toContain("Engine Development");
  });

  test("places the final study figures in their sections and native disclosures", () => {
    window.history.replaceState(null, "", "/#engine-development");
    act(() => root.render(<App />));
    const figures = [
      ["07_5mm_minus_10mm_power.webp", "verification", false],
      ["02_power_delta_percent.webp", "intake", false],
      ["01_power_delta_HP.webp", "intake", true],
      ["05_average_power.webp", "intake", false],
      ["08_power_by_RPM_band.webp", "intake", false],
      ["09_torque_by_RPM_band.webp", "intake", true],
    ];
    for (const [file, section, expandable] of figures) {
      const url = `/engine-development/${file}`;
      const image = container.querySelector(`#${section} img[src="${url}"]`);
      expect(image).not.toBeNull();
      expect(image.alt.length).toBeGreaterThan(20);
      expect(image.closest("a").getAttribute("href")).toBe(url);
      expect(image.closest("a").target).toBe("_blank");
      expect(Boolean(image.closest("details"))).toBe(expandable);
    }
    expect(container.querySelector('#acoustics img[src$="resonator-comparison.webp"]').closest("details").hasAttribute("open")).toBe(false);
    const disclosures = [...container.querySelectorAll("details")];
    expect(disclosures).toHaveLength(4);
    for (const disclosure of disclosures) {
      expect(disclosure.firstElementChild.tagName).toBe("SUMMARY");
      expect(disclosure.querySelector("summary").textContent.length).toBeGreaterThan(20);
    }
    expect(container.querySelectorAll(".ed-table-scroll table caption")).toHaveLength(6);
    expect(container.querySelectorAll(".ed-slot")).toHaveLength(0);
    expect(container.textContent).not.toMatch(/figure pending/i);
  });

  test("shows the 264-run overview once and preserves the featured chapter", () => {
    act(() => root.render(<App />));
    expect(container.querySelector("#gt-title").textContent).toBe("Connect the exhaust to the engine cycle.");
    expect(container.querySelector(".ed-overview").textContent).toContain("264 runs");
    expect(container.textContent).not.toContain("I also repeated the intake sweep");
    expect(container.querySelector('#system-model img[src="/engine-development/gt-power-model.webp"]')).not.toBeNull();
  });

  test("loads an initial intake deep link and recovers from an unknown study", () => {
    window.history.replaceState(null, "", "/#engine-development/intake");
    act(() => root.render(<App />));
    act(() => jest.runOnlyPendingTimers());
    expect(document.activeElement.id).toBe("intake");
    navigate("#engine-development/unknown");
    expect(document.activeElement.id).toBe("ed-title");
    navigate("#system-model");
    expect(document.activeElement.id).toBe("system-model");
  });
});
