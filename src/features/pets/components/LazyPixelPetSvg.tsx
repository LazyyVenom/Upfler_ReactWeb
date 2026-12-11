import { Component, Suspense, type ComponentProps, type ReactNode } from "react";
import { lazyPage } from "@/shared/utils/lazyPage";
import type { PixelPetSvg } from "./PixelPetSvg";

type Props = ComponentProps<typeof PixelPetSvg>;

const Sprite = lazyPage<Props>(() => import("./PixelPetSvg").then((m) => ({ default: m.PixelPetSvg })));

class SpriteBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function LazyPixelPetSvg(props: Props) {
  const size = props.size ?? 96;
  const placeholder = (
    <span aria-hidden="true" className={`inline-block ${props.className ?? ""}`} style={{ width: size, height: size }} />
  );
  return (
    <SpriteBoundary fallback={placeholder}>
      <Suspense fallback={placeholder}>
        <Sprite {...props} />
      </Suspense>
    </SpriteBoundary>
  );
}
