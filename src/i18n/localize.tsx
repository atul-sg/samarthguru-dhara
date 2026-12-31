import { Children, cloneElement, createElement, isValidElement, type ElementType, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { plainText } from "@/lib/sanitize";
import { hindiHref } from "./config";
import type { Translate } from "./translate";

/**
 * Turns a rendered page into Hindi: walks its elements, translates the texts and points links to
 * the Hindi pages. Components inside are wrapped so that what they render is translated as well.
 * Data passed to components (programs, form values…) is left alone, so their logic still works.
 */
export type Localize = <T extends ReactNode>(node: T) => T;

/** Props that are shown to visitors (or read out by screen readers). */
const TEXT_PROPS = ["title", "alt", "placeholder", "aria-label", "label", "caption"];
type Props = Record<string, unknown> & { children?: ReactNode };

/** For the server: how "use client" components get their Hindi, and what a page waits for. */
type ServerOptions = {
  siteUrl?: string;
  /** Resolves once the texts just read from the calendar have their Hindi. */
  ready?: () => Promise<void>;
  /** Gives a "use client" element the Hindi of the live texts in its props. */
  forBrowser?: (el: ReactElement<Props>) => ReactElement;
};

export function makeLocalize(t: Translate, { siteUrl = "", ready, forBrowser }: ServerOptions = {}): Localize {
  const wrapped = new WeakMap<object, ElementType>();
  const wrappers = new WeakSet<object>();

  /** The same component, with what it renders translated. Kept per component so its state survives. */
  const wrap = (type: (props: Props) => unknown): ElementType => {
    let w = wrapped.get(type);
    if (!w) {
      const Localized = (props: Props) => {
        const out = type(props);
        return out instanceof Promise ? out.then(async (n) => (await ready?.(), walk(n as ReactNode))) : walk(out as ReactNode);
      };
      Localized.displayName = `Hindi(${type.name || "Component"})`;
      w = Localized as unknown as ElementType;
      wrapped.set(type, w);
      wrappers.add(Localized);
    }
    return w;
  };

  const html = (s: string) => s.replace(/(^|>)([^<]+)/g, (_, tag: string, text: string) => tag + htmlText(text));
  const htmlText = (text: string) => {
    const plain = plainText(text);
    const hi = t(plain);
    return hi === plain ? text : hi.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  };

  /** Structured data for search engines (JSON-LD). */
  const structured = (value: unknown, key = ""): unknown => {
    if (Array.isArray(value)) return value.map((v) => structured(v, key));
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, structured(v, k)]));
    if (typeof value !== "string") return value;
    if (["name", "headline", "text", "description"].includes(key)) return t(value);
    if (["url", "item"].includes(key) && siteUrl && value.startsWith(`${siteUrl}/`)) return siteUrl + hindiHref(value.slice(siteUrl.length));
    return value;
  };

  const element = (el: ReactElement<Props>): ReactElement => {
    const { type, props } = el;
    if (props["data-no-localize"]) return el;

    // A component of ours: translate what it renders, not what it is given.
    if (typeof type === "function" && type !== Link && !isClientReference(type) && !type.prototype?.isReactComponent) {
      if (wrappers.has(type)) return el;
      return createElement(wrap(type as (props: Props) => unknown), el.key === null ? props : { ...props, key: el.key });
    }

    const next: Props = {};
    for (const k of TEXT_PROPS) if (typeof props[k] === "string") next[k] = t(props[k] as string);
    if (typeof props.href === "string") next.href = hindiHref(props.href);
    for (const [k, v] of Object.entries(props)) if (k !== "children" && isValidElement(v)) next[k] = walk(v);
    if (typeof props.html === "string") next.html = html(props.html); // rich text, e.g. a program's description
    if (Array.isArray(props.tabs))
      next.tabs = (props.tabs as { label: string; content: ReactNode }[]).map((x) => ({ ...x, label: t(x.label), content: walk(x.content) }));
    // <option>Text</option> sends its text with the form: keep sending the English one.
    if (type === "option" && props.value === undefined) next.value = Children.toArray(props.children).join("");

    const inner = props.dangerouslySetInnerHTML as { __html: string } | undefined;
    if (inner?.__html) {
      if (props.type === "application/ld+json")
        next.dangerouslySetInnerHTML = { __html: JSON.stringify(structured(JSON.parse(inner.__html))).replace(/</g, "\\u003c") };
      else if (type !== "script" && type !== "style") next.dangerouslySetInnerHTML = { __html: html(inner.__html) };
    }

    const { children } = props;
    const done =
      children === undefined || typeof children === "function"
        ? cloneElement(el, next)
        : Array.isArray(children)
          ? cloneElement(el, next, ...children.map(walk))
          : cloneElement(el, next, walk(children));
    return forBrowser && type !== Link && isClientReference(type) ? forBrowser(done) : done;
  };

  function walk<T extends ReactNode>(node: T): T {
    if (typeof node === "string") return t(node) as T;
    if (Array.isArray(node)) return node.map(walk) as unknown as T;
    if (isValidElement(node)) return element(node as ReactElement<Props>) as T;
    return node;
  }
  return walk;
}

/** On the server, "use client" components are only references: they translate themselves (useLocalize). */
const isClientReference = (type: unknown) =>
  (type as { $$typeof?: symbol }).$$typeof === Symbol.for("react.client.reference");
