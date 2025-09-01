import React from "react";

// Example node data for a horizontal neural network
const nodes = [
  { id: 0, x: 80, y: 60, r: 32, label: "G", color: "#34A853" }, // hub
  { id: 1, x: 60, y: 160, r: 24, label: "D", color: "#4285F4" },
  { id: 2, x: 160, y: 110, r: 24, label: "W", color: "#25D366" },
  { id: 3, x: 240, y: 60, r: 20, label: "M", color: "#006AFF" },
  { id: 4, x: 320, y: 110, r: 28, label: "N", color: "#1a1a2e" }, // hub
  { id: 5, x: 420, y: 60, r: 20, label: "A", color: "#6366f1" },
  { id: 6, x: 400, y: 160, r: 16, label: "S", color: "#8b5cf6" },
  { id: 7, x: 320, y: 200, r: 16, label: "F", color: "#f59e0b" },
  { id: 8, x: 240, y: 160, r: 18, label: "L", color: "#ec4899" },
  { id: 9, x: 160, y: 200, r: 16, label: "E", color: "#06b6d4" },
];

// Example connections (edges) between nodes
const edges = [
  [0, 1], [0, 2], [1, 2], [2, 3], [2, 8], [3, 4], [4, 5], [4, 6], [4, 7], [4, 8], [5, 6], [6, 7], [7, 8], [8, 9], [2, 9], [1, 9], [3, 8],
];

const svgWidth = 480;
const svgHeight = 220;

interface IntegrationNetworkProps {
  className?: string;
  headline?: string;
}

export default function IntegrationNetwork({ className, headline }: IntegrationNetworkProps) {
  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center min-h-[180px] md:min-h-[220px] ${className || ''}`}
    >
      {headline && (
        <h3 className="text-2xl font-bold mb-4 leading-tight text-center text-white" style={{marginTop: 8}}>
          {headline}
        </h3>
      )}
      <svg
        className="block mx-auto"
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        fill="none"
      >
        <defs>
          {/* Professional gradient */}
          <linearGradient id="connection-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#64748b" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#475569" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#334155" stopOpacity="0.8" />
          </linearGradient>
          
          {/* Active connection gradient */}
          <linearGradient id="active-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#1d4ed8" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#1e40af" stopOpacity="0.6" />
          </linearGradient>

          {/* Subtle shadow */}
          <filter id="subtle-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000000" floodOpacity="0.15" />
          </filter>

          {/* Node inner shadow */}
          <filter id="inner-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1"/>
            <feOffset dx="1" dy="1" result="offset"/>
            <feFlood floodColor="#000000" floodOpacity="0.2"/>
            <feComposite in2="offset" operator="in"/>
            <feMerge>
              <feMergeNode/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Draw connections */}
        {edges.map(([from, to], idx) => {
          const n1 = nodes[from];
          const n2 = nodes[to];
          
          // Calculate connection path with subtle curve
          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // Subtle curve for organic feel
          const midX = (n1.x + n2.x) / 2;
          const midY = (n1.y + n2.y) / 2;
          const curvature = distance * 0.1;
          const controlX = midX + (dy / distance) * curvature;
          const controlY = midY - (dx / distance) * curvature;
          
          // Determine if this is a high-activity connection (connected to hubs)
          const isHighActivity = (n1.r > 24 || n2.r > 24);
          
          return (
            <g key={idx}>
              {/* Connection line */}
              <path
                d={`M ${n1.x} ${n1.y} Q ${controlX} ${controlY} ${n2.x} ${n2.y}`}
                stroke={isHighActivity ? "url(#active-gradient)" : "url(#connection-gradient)"}
                strokeWidth={isHighActivity ? "2.5" : "1.5"}
                fill="none"
                strokeLinecap="round"
              >
                {/* Subtle flow animation for active connections */}
                {isHighActivity && (
                  <animate
                    attributeName="stroke-opacity"
                    values="0.6;1;0.6"
                    dur="2s"
                    repeatCount="indefinite"
                    begin={`${idx * 0.2}s`}
                  />
                )}
              </path>
              
              {/* Data flow indicator */}
              {isHighActivity && (
                <circle r="2" fill="#3b82f6" opacity="0.8">
                  <animateMotion
                    dur="3s"
                    repeatCount="indefinite"
                    begin={`${idx * 0.3}s`}
                  >
                    <mpath href={`#path-${idx}`} />
                  </animateMotion>
                </circle>
              )}
              
              {/* Hidden path for animation */}
              <path
                id={`path-${idx}`}
                d={`M ${n1.x} ${n1.y} Q ${controlX} ${controlY} ${n2.x} ${n2.y}`}
                fill="none"
                stroke="none"
              />
            </g>
          );
        })}

        {/* Draw nodes */}
        {nodes.map((node) => (
          <g key={node.id}>
            {/* Node background circle */}
            <circle
              cx={node.x}
              cy={node.y}
              r={node.r + 2}
              fill="#ffffff"
              opacity="0.9"
              filter="url(#subtle-shadow)"
            />
            
            {/* Main node */}
            <circle
              cx={node.x}
              cy={node.y}
              r={node.r}
              fill={node.color}
              stroke="#ffffff"
              strokeWidth="2"
              filter="url(#inner-shadow)"
            />
            
            {/* Subtle highlight */}
            <circle
              cx={node.x - node.r * 0.25}
              cy={node.y - node.r * 0.25}
              r={node.r * 0.2}
              fill="#ffffff"
              opacity="0.3"
            />
            
            {/* Node label */}
            <text
              x={node.x}
              y={node.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={node.r > 24 ? "16" : "14"}
              fill="#ffffff"
              fontWeight="600"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              {node.label}
            </text>
            
            {/* Hub indicator for large nodes */}
            {node.r > 24 && (
              <circle
                cx={node.x}
                cy={node.y}
                r={node.r + 6}
                fill="none"
                stroke={node.color}
                strokeWidth="1"
                opacity="0.4"
                strokeDasharray="3 2"
              >
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values={`0 ${node.x} ${node.y};360 ${node.x} ${node.y}`}
                  dur="8s"
                  repeatCount="indefinite"
                />
              </circle>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}