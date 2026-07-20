"use client";

import React, { useEffect, useRef, useState } from "react";

interface MermaidProps {
  chart: string;
}

export default function Mermaid({ chart }: MermaidProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const uniqueId = `mermaid-${Math.random().toString(36).substring(2, 9)}`;

    async function renderChart() {
      try {
        // Dynamically import mermaid only on the client side
        const mermaid = (await import("mermaid")).default;
        
        // Initialize mermaid with strict security rules to prevent XSS
        mermaid.initialize({
          startOnLoad: false,
          theme: "neutral",
          securityLevel: "strict", // TODO(security): strict mode prevents XSS in HTML tags inside SVGs
          themeVariables: {
            background: "#ffffff",
            primaryColor: "#f4f4f5",
            lineColor: "#e4e4e7",
            textColor: "#27272a",
          }
        });

        const cleanChart = chart.trim();
        
        // Render the SVG using the chart string
        const { svg: renderedSvg } = await mermaid.render(uniqueId, cleanChart);
        
        if (isMounted) {
          setSvg(renderedSvg);
          setLoading(false);
          setError(null);
        }
      } catch (err: any) {
        console.error("Mermaid parsing error:", err);
        if (isMounted) {
          setError(err.message || "Failed to parse diagram");
          setLoading(false);
        }
      }
    }

    renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart]);

  if (error) {
    // Fall back to a standard dark code pre block if parse fails
    return (
      <pre className="my-4 p-4 rounded-xl bg-neutral-900 text-neutral-100 overflow-x-auto font-mono text-xs border border-neutral-800">
        <code>{chart}</code>
      </pre>
    );
  }

  return (
    <div className="w-full flex justify-center my-6 overflow-x-auto border border-neutral-200/80 p-4 rounded-2xl bg-white shadow-sm min-h-[150px] relative">
      {loading && (
        <div className="absolute inset-0 bg-white/50 backdrop-blur-sm flex items-center justify-center text-xs text-neutral-400 font-mono animate-pulse rounded-2xl">
          Rendering diagram...
        </div>
      )}
      <div 
        ref={elementRef} 
        className={`mermaid-wrapper w-full max-w-full ${loading ? "invisible h-0" : ""}`}
        // TODO(security): Safe as the SVG content is fully sanitized by Mermaid's securityLevel: 'strict'
        dangerouslySetInnerHTML={{ __html: svg }} 
      />
    </div>
  );
}
