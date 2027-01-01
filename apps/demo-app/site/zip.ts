/** Packs a folder into a zip file, for the download of the extension. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";

/** 1 January 2027 for every file, so the same content always gives the same zip. */
const DATE = ((2027 - 1980) << 9) | (1 << 5) | 1;

function filesIn(folder: string, below = ""): string[] {
  return readdirSync(join(folder, below))
    .sort()
    .flatMap((name) => {
      const path = below ? `${below}/${name}` : name;
      return statSync(join(folder, path)).isDirectory()
        ? filesIn(folder, path)
        : [path];
    });
}

export function zipFolder(folder: string, name: string): Buffer {
  const parts: Buffer[] = [];
  const index: Buffer[] = [];
  let at = 0;

  const files = filesIn(folder);
  for (const file of files) {
    const path = Buffer.from(`${name}/${file}`);
    const content = readFileSync(join(folder, file));
    const packed = deflateRawSync(content, { level: 9 });

    // The same 26 bytes describe the file in front of it and in the index
    const facts = Buffer.alloc(26);
    facts.writeUInt16LE(20, 0);
    facts.writeUInt16LE(8, 4);
    facts.writeUInt16LE(DATE, 8);
    facts.writeUInt32LE(crc32(content), 10);
    facts.writeUInt32LE(packed.length, 14);
    facts.writeUInt32LE(content.length, 18);
    facts.writeUInt16LE(path.length, 22);

    const before = Buffer.concat([Buffer.from("PK\x03\x04"), facts, path]);
    const place = Buffer.alloc(14);
    place.writeUInt32LE(at, 10);
    index.push(
      Buffer.concat([Buffer.from("PK\x01\x02\x14\x00"), facts, place, path]),
    );
    parts.push(before, packed);
    at += before.length + packed.length;
  }

  const list = Buffer.concat(index);
  const last = Buffer.alloc(22);
  last.write("PK\x05\x06", 0, "latin1");
  last.writeUInt16LE(files.length, 8);
  last.writeUInt16LE(files.length, 10);
  last.writeUInt32LE(list.length, 12);
  last.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, list, last]);
}
