export function scrollReader(el: HTMLElement, to: Element) {
  const scene = el.querySelector<HTMLElement>(".hoursStage");
  const offset =
    scene &&
    getComputedStyle(scene).position === "sticky" &&
    scene.offsetWidth >= el.clientWidth - 1
      ? scene.offsetHeight
      : 0;
  el.scrollTop +=
    ((to.getBoundingClientRect().top - el.getBoundingClientRect().top) *
      el.offsetHeight) /
      el.getBoundingClientRect().height -
    offset;
}
