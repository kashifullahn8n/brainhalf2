import React from "react";

export default function DocumentToPDFLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header skeleton */}
        <div className="text-center mb-12">
          <div className="h-12 w-3/4 mx-auto bg-gradient-to-r from-slate-200 to-slate-300 rounded-2xl animate-pulse mb-6"></div>
          <div className="h-6 w-1/2 mx-auto bg-gradient-to-r from-slate-200 to-slate-300 rounded animate-pulse"></div>
        </div>

        {/* Main content skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left panel - Upload & Conversion */}
          <div className="space-y-8">
            <div className="bg-white rounded-3xl border-2 border-dashed border-slate-300 p-8 md:p-12 shadow-lg animate-pulse">
              <div className="flex flex-col items-center justify-center space-y-6">
                <div className="h-24 w-24 rounded-full bg-slate-200"></div>
                <div className="space-y-3 text-center">
                  <div className="h-8 w-72 mx-auto bg-slate-200 rounded"></div>
                  <div className="h-4 w-56 mx-auto bg-slate-200 rounded"></div>
                </div>
                <div className="h-14 w-56 bg-slate-200 rounded-2xl"></div>
              </div>

              {/* Supported formats skeleton */}
              <div className="mt-12">
                <div className="h-8 w-48 bg-slate-200 rounded mb-6"></div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <div
                      key={i}
                      className="h-20 rounded-xl bg-slate-100 animate-pulse"
                      style={{ animationDelay: `${i * 50}ms` }}
                    ></div>
                  ))}
                </div>
              </div>
            </div>

            {/* Conversion options skeleton */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <div className="h-8 w-56 bg-slate-200 rounded mb-6"></div>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 animate-pulse"
                    style={{ animationDelay: `${i * 100}ms` }}
                  >
                    <div className="h-6 w-6 rounded-full bg-slate-300"></div>
                    <div className="h-6 w-40 bg-slate-300 rounded"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel - Preview & Results */}
          <div className="space-y-8">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <div className="h-8 w-40 bg-slate-200 rounded mb-6"></div>
              <div className="h-64 w-full bg-slate-100 rounded-xl animate-pulse"></div>
              <div className="mt-6 space-y-3">
                <div className="h-6 w-32 bg-slate-200 rounded"></div>
                <div className="h-4 w-full bg-slate-100 rounded"></div>
                <div className="h-4 w-3/4 bg-slate-100 rounded"></div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <div className="h-8 w-48 bg-slate-200 rounded mb-6"></div>
              <div className="space-y-4">
                <div className="h-12 w-full bg-slate-300 rounded-xl animate-pulse"></div>
                <div className="h-12 w-full bg-slate-200 rounded-xl animate-pulse"></div>
              </div>
              <div className="mt-8 space-y-3">
                <div className="h-4 w-full bg-slate-100 rounded"></div>
                <div className="h-4 w-3/4 bg-slate-100 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}