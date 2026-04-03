import React from "react";

export default function ExtractorLoading() {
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
          {/* Left panel - Upload & OCR settings */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-3xl border-2 border-dashed border-slate-300 p-8 md:p-12 shadow-lg animate-pulse">
              <div className="flex flex-col items-center justify-center space-y-6">
                <div className="h-20 w-20 rounded-full bg-slate-200"></div>
                <div className="space-y-3 text-center">
                  <div className="h-8 w-64 mx-auto bg-slate-200 rounded"></div>
                  <div className="h-4 w-48 mx-auto bg-slate-200 rounded"></div>
                </div>
                <div className="h-14 w-48 bg-slate-200 rounded-2xl"></div>
              </div>

              {/* OCR options skeleton */}
              <div className="mt-12">
                <div className="h-8 w-56 bg-slate-200 rounded mb-6"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="p-6 rounded-xl bg-slate-50 border border-slate-200 animate-pulse"
                      style={{ animationDelay: `${i * 100}ms` }}
                    >
                      <div className="h-6 w-32 bg-slate-300 rounded mb-4"></div>
                      <div className="space-y-2">
                        <div className="h-4 w-full bg-slate-300 rounded"></div>
                        <div className="h-4 w-3/4 bg-slate-300 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Extracted text preview skeleton */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <div className="h-8 w-48 bg-slate-200 rounded mb-6"></div>
              <div className="h-64 w-full bg-slate-100 rounded-xl animate-pulse"></div>
              <div className="mt-6 flex gap-4">
                <div className="h-10 w-32 bg-slate-300 rounded-lg"></div>
                <div className="h-10 w-32 bg-slate-200 rounded-lg"></div>
              </div>
            </div>
          </div>

          {/* Right panel - AI features & results */}
          <div className="space-y-8">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <div className="h-8 w-40 bg-slate-200 rounded mb-6"></div>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 animate-pulse"
                    style={{ animationDelay: `${i * 100}ms` }}
                  >
                    <div className="h-10 w-10 rounded-full bg-slate-300"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 bg-slate-300 rounded"></div>
                      <div className="h-3 w-1/2 bg-slate-300 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <div className="h-8 w-56 bg-slate-200 rounded mb-6"></div>
              <div className="space-y-3">
                <div className="h-4 w-full bg-slate-100 rounded"></div>
                <div className="h-4 w-3/4 bg-slate-100 rounded"></div>
                <div className="h-4 w-2/3 bg-slate-100 rounded"></div>
                <div className="h-4 w-1/2 bg-slate-100 rounded"></div>
              </div>
              <div className="mt-8 h-12 w-full bg-slate-300 rounded-xl"></div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <div className="h-8 w-48 bg-slate-200 rounded mb-6"></div>
              <div className="space-y-2">
                <div className="h-6 w-full bg-slate-100 rounded"></div>
                <div className="h-6 w-3/4 bg-slate-100 rounded"></div>
                <div className="h-6 w-2/3 bg-slate-100 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}