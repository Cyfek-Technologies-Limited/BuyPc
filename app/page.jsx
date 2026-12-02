import { readFileSync } from "node:fs";
import path from "node:path";
import ThemeScripts from "./theme-scripts";
import { readCatalog } from "./catalog-store";
import { storefrontMarkup } from "./laptop-markup";
import scripts from "./snapshot/scripts.json";

const snapshot = path.join(process.cwd(), "app", "snapshot");
const readSection = (name) => readFileSync(path.join(snapshot, `${name}.html`), "utf8");

function Section({ name, tag: Tag = "div", unwrap = false, slots = {}, ...props }) {
  const source = readSection(name).trim().replace(/__[A-Z_0-9]+?__/g, (slot) => slots[slot] ?? slot);
  const html = unwrap ? source.slice(source.indexOf(">") + 1, source.lastIndexOf("</")) : source;
  return <Tag {...props} dangerouslySetInnerHTML={{ __html: html }} />;
}

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }) {
  const [catalog, params] = await Promise.all([readCatalog(), searchParams]);
  const slots = storefrontMarkup(catalog, params);
  return (
    <>
      <Section name="icons" className="tw:contents" />
      <div id="page" className="site">
        <Section name="campaign" tag="div" unwrap id="campaign-bar" className="campaign-bar em-relative campaign-bar-type--marquee" />
        <Section name="header" slots={slots} tag="header" unwrap id="site-header" className="site-header" />
        <Section name="content" slots={slots} tag="div" unwrap id="site-content" className="site-content" />
        <Section name="footer" tag="footer" unwrap id="site-footer" className="site-footer" />
        <Section name="after-footer" className="tw:contents" />
      </div>
      <Section name="panels" slots={slots} className="tw:contents" />
      <div hidden dangerouslySetInnerHTML={{
        __html: scripts.map(({ id, src, code }) =>
          `<script${id ? ` id="${id}"` : ""}${src ? ` src="${src}"` : ""}>${code ?? ""}</script>`
        ).join("\n"),
      }} />
      <ThemeScripts />
    </>
  );
}

