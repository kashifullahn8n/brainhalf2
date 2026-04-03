import React from "react";

export default function PDFMergerLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header skeleton */}
        <div className="text-center mb-12">
          <div className="h-12 w-3/4 mx-auto bg-gradient-to-r from-slate-200 to-slate-300 rounded-2xl animate-pulse mb-6"></div>
          <div className="h-6 w-1/2 mx-auto bg-gradient-to-r from-slate-200 to-slate-300 rounded animate-pulse"></div>
        </div>

        {/* Main content skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left panel - Upload area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl border-2 border-dashed border-slate-300 p-8 md:p-12 shadow-lg animate-pulse">
              <div className="flex flex-col items-center justify-center space-y-6">
                <div className="h-20 w-20 rounded-full bg-slate-200"></div>
                <div className="space-y-3 text-center">
                  <div className="h-8 w-64 mx-auto bg-slate-200 rounded"></div>
                  <div className="h-4 w-48 mx-auto bg-slate-200 rounded"></div>
                  <div className="h-4 w-56 mx-auto bg-slate-200 rounded"></div>
                </div>
                <div className="h-14 w-48 bg-slate-200 rounded-2xl"></div>
              </div>

              {/* File list skeleton */}
              <div className="mt-12 space-y-4">
                <div className="h-8 w-40 bg-slate-200 rounded mb-6"></div>
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200 animate-pulse"
                    style={{ animationDelay: `${i * 100}ms` }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-slate-300"></div>
                      <div className="space-y-2">
                        <div className="h-4 w-48 bg-slate-300 rounded"></div>
                        <div className="h-3 w-32 bg-slate-300 rounded"></div>
                      </div>
                    </div>
                    <div className="h-8 w-20 bg-slate-300 rounded"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel - Controls */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <div className="h-8 w-40 bg-slate-200 rounded mb-6"></div>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between animate-pulse"
                    style={{ animationDelay: `${i * 100}ms` }}
                  >
                    <div className="h-6 w-32 bg-slate-200 rounded"></div>
                    <div className="h-6 w-16 bg-slate-200 rounded"></div>
                  </div>
                ))}
              </div>
              <div className="mt-8 h-12 w-full bg-slate-300 rounded-xl"></div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <div className="h-8 w-48 bg-slate-200 rounded mb-6"></div>
              <div className="space-y-3">
                <div className="h-4 w-full bg-slate-100 rounded"></div>
                <div className="h-4 w-3/4 bg-slate-100 rounded"></div>
                <div className="h-4 w-2/3 bg-slate-100 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}