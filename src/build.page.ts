import build from "./_data/build.ts";

export const url = "/build.txt";

export default function () {
  return `LAST BUILD: ${build.timestamp.toISOString()} ENV: ${build.env}`;
}
