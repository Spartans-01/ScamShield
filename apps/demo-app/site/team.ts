/** The people behind ScamShield. Pictures live in src/pictures, cut to 560 × 610. */
import { esc, icon } from "../src/ui";

interface Member {
  name: string;
  role: string;
  picture: string;
  links?: [name: string, href: string][];
}

export const LINKEDIN = "https://www.linkedin.com/in/divin-daniel-1b2342343/";

const TEAM: Member[] = [
  {
    name: "Divin Daniel",
    role: "Project owner, full-stack developer and system architect",
    picture: "divin-daniel.webp",
    links: [
      ["Website", "https://www.divindaniel.com"],
      ["LinkedIn", LINKEDIN],
    ],
  },
  {
    name: "Daniel Balepe",
    role: "Full-stack developer",
    picture: "daniel-balepe.webp",
  },
  {
    name: "Emmanuel Stakio",
    role: "Data scientist, machine learning",
    picture: "emmanuel-stakio.webp",
  },
  {
    name: "Emmanuel Mukanku",
    role: "Business analyst and documentation specialist",
    picture: "emmanuel-mukanku.webp",
  },
];

const linksOf = ({ links = [] }: Member): string =>
  links
    .map(
      ([name, href]) =>
        `<a href="${href}" target="_blank" rel="noopener">${name} ${icon("arrow", 13)}</a>`,
    )
    .join("");

export const team = `<ul class="people" id="people" data-arrive>${TEAM.map(
  (member, i) => `
    <li style="--i: ${i}">
      <div class="portrait"><img src="/src/pictures/${member.picture}" width="560" height="610" loading="lazy" alt="${esc(member.name)}" /></div>
      <h3>${esc(member.name)}</h3>
      <p>${esc(member.role)}</p>
      ${member.links ? `<p class="links">${linksOf(member)}</p>` : ""}
    </li>`,
).join("")}</ul>`;
