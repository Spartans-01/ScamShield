/** A field of people. An attack spreads through it from one person to the next. */
import { calm } from "./motion";

/** Who clicks when nobody is chosen: third row, fourth from the left. */
const SOMEBODY = 2 * 15 + 3;
const SPREAD = 1200;

export interface Crowd {
  people: SVGElement[];
  /** Chooses the person with whom it begins. */
  from(person: SVGElement): void;
  /** Marks this many people, those next to each other first. */
  reach(count: number): void;
  /** Everyone is safe, and the first person has a guard. */
  save(): void;
}

export function startCrowd(field: Element): Crowd {
  const people = [...field.querySelectorAll<SVGElement>("use")];
  const at = (person: Element, side: "x" | "y") =>
    Number(person.getAttribute(side));
  let order = people;
  let reached = 0;

  const from = (first: SVGElement) => {
    const far = (person: SVGElement) =>
      person === first
        ? -9
        : Math.hypot(
            at(person, "x") - at(first, "x"),
            at(person, "y") - at(first, "y"),
          ) /
            30 +
          // Uneven, as it is in life, but the same every time
          ((people.indexOf(person) * 37) % 11) / 5;
    const places = new Map(people.map((person) => [person, far(person)]));
    order = [...people].sort((a, b) => places.get(a)! - places.get(b)!);
  };
  const reach = (count: number) => {
    const fresh = Math.abs(count - reached) || 1;
    const start = Math.min(count, reached);
    order.forEach((person, i) => {
      const wait = calm.matches ? 0 : ((i - start) / fresh) * SPREAD;
      person.style.transitionDelay = `${Math.round(Math.max(0, wait))}ms`;
      person.classList.toggle("hit", i < count);
      person.classList.remove("safe");
    });
    reached = count;
  };
  from(people[SOMEBODY]!);
  return {
    people,
    from,
    reach,
    save() {
      reach(0);
      // The green goes the same way as the attack did, only faster
      order.forEach((person, i) => {
        person.style.transitionDelay = calm.matches ? "0ms" : `${i * 4}ms`;
      });
      order[0]!.classList.add("safe");
    },
  };
}
