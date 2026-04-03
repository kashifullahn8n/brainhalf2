import React from "react";
import { cn } from "@/lib/utils";

interface LoadingSkeletonProps {
  type?: "card" | "list" | "page" | "text" | "image";
  count?: number;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  type = "page",
  count = 1,
  className,
}) => {
  const skeletons = Array.from({ length: count }, (_, i) => i);

  if (type === "card") {
    return (
      <>
        {skeletons.map((i) => (
          <div
            key={i}
            className={cn(
              "rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 animate-pulse",
              "border border-slate-200/50 shadow-sm",
              className
            )}
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="p-6">
              <div className="h-6 w-3/4 bg-slate-300 rounded mb-4"></div>
              <div className="h-4 w-1/2 bg-slate-300 rounded mb-2"></div>
              <div className="h-4 w-2/3 bg-slate-300 rounded"></div>
            </div>
          </div>
        ))}
      </>
    );
  }

  if (type === "list") {
    return (
      <div className={cn("space-y-4", className)}>
        {skeletons.map((i) => (
          <div
            key={i}
            className="flex items-center gap-4 p-4 rounded-lg bg-gradient-to-r from-slate-100 to-slate-200/50 animate-pulse"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="h-12 w-12 rounded-full bg-slate-300"></div>
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-slate-300 rounded"></div>
              <div className="h-3 w-1/2 bg-slate-300 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "text") {
    return (
      <div className={cn("space-y-3", className)}>
        {skeletons.map((i) => (
          <div
            key={i}
            className="h-4 bg-gradient-to-r from-slate-200 to-slate-300 rounded animate-pulse"
            style={{
              width: `${80 + (i % 3) * 10}%`,
              animationDelay: `${i * 100}ms`,
            }}
          ></div>
        ))}
      </div>
    );
  }

  if (type === "image") {
    return (
      <div
        className={cn(
          "rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 animate-pulse",
          className
        )}
      ></div>
    );
  }

  // Default page skeleton
  return (
    <div className={cn("space-y-8", className)}>
      {/* Header */}
      <div className="space-y-4">
        <div className="h-10 w-3/4 bg-gradient-to-r from-slate-200 to-slate-300 rounded animate-pulse"></div>
        <div className="h-4 w-1/2 bg-gradient-to-r from-slate-200 to-slate-300 rounded animate-pulse"></div>
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 animate-pulse p-6 space-y-4"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="h-40 w-full bg-slate-300 rounded-lg"></div>
            <div className="h-6 w-3/4 bg-slate-300 rounded"></div>
            <div className="h-4 w-1/2 bg-slate-300 rounded"></div>
            <div className="h-4 w-2/3 bg-slate-300 rounded"></div>
          </div>
        ))}
      </div>

      {/* Sidebar/Additional content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 bg-gradient-to-r from-slate-100 to-slate-200 rounded-xl animate-pulse"
              style={{ animationDelay: `${i * 150}ms` }}
            ></div>
          ))}
        </div>
        <div className="space-y-6">
          <div className="h-48 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl animate-pulse"></div>
          <div className="h-32 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl animate-pulse"></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSkeleton;