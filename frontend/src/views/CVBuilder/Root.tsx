import React from 'react';


const CVBuilderRoot = ({ children }: { children?: React.ReactNode }) => {
  return (
    <div className="w-full bg-slate-50 min-h-screen">
      {children}
    </div>
  );
};

export default CVBuilderRoot;
