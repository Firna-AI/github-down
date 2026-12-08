type Child = Node | string;

interface ElementOptions {
  readonly className?: string;
  readonly attrs?: Readonly<Record<string, string>>;
}

// Builds an HTML element. Strings become text nodes, so nothing is parsed as markup.
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: ElementOptions = {},
  children: readonly Child[] = [],
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (options.className !== undefined) {
    element.className = options.className;
  }
  for (const [name, value] of Object.entries(options.attrs ?? {})) {
    element.setAttribute(name, value);
  }
  element.append(...children);
  return element;
}

export function externalLink(
  children: readonly Child[],
  url: string,
  className?: string,
): HTMLAnchorElement {
  const attrs = { href: url, target: "_blank", rel: "noopener" };
  return className === undefined
    ? h("a", { attrs }, children)
    : h("a", { className, attrs }, children);
}
