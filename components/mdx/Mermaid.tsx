'use client';

import { useEffect, useId, useRef, useState } from 'react';

interface MermaidProps {
  readonly chart: string;
}

function isDark(): boolean {
  return document.documentElement.classList.contains('dark');
}

/**
 * Mermaid diagram. The diagram source shows until mermaid (a lazy chunk) loads near the viewport,
 * and the diagram redraws when the theme changes.
 */
export function Mermaid({ chart }: MermaidProps) {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<HTMLDivElement>(null);
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [svg, setSvg] = useState<string | null>(null);
  const [near, setNear] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(isDark());
    const observer = new MutationObserver(() => setDark(isDark()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element || near) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [near]);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    void (async () => {
      try {
        const { default: mermaid } = await import('mermaid');
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: dark ? 'dark' : 'neutral',
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        });
        const result = await mermaid.render(`mermaid-${id}-${dark ? 'd' : 'l'}`, chart);
        if (!cancelled) setSvg(result.svg);
      } catch (error) {
        console.error('Mermaid diagram failed to render', error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [near, dark, chart, id]);

  // The SVG comes from mermaid with securityLevel 'strict', rendered from the post's own source.
  useEffect(() => {
    if (svgRef.current && svg) svgRef.current.innerHTML = svg;
  }, [svg]);

  return (
    <div ref={ref} className="not-prose my-6 overflow-x-auto rounded-xl border bg-card p-4">
      <div
        ref={svgRef}
        hidden={!svg}
        className="mx-auto flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
      />
      {svg ? null : <pre className="text-xs text-muted-foreground">{chart}</pre>}
    </div>
  );
}
