import { initialRouteModules } from "./initialRoute";

declare const __ROUTE_CHUNKS__: Record<string, string[]>;

function loggedIn(): boolean {
  try {
    return Boolean(localStorage.getItem("access_token"));
  } catch {
    return false;
  }
}

const files = new Set(
  (initialRouteModules(location.pathname, loggedIn()) ?? []).flatMap((name) => __ROUTE_CHUNKS__[name] ?? []),
);

for (const href of files) {
  const link = document.createElement("link");
  link.rel = "modulepreload";
  link.crossOrigin = "";
  link.href = href;
  document.head.appendChild(link);
}
