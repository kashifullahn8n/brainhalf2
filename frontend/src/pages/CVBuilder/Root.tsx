import React from 'react';
import { Outlet } from 'react-router-dom';

const CVBuilderRoot: React.FC = () => {
  return (
    <div className="w-full bg-[#F3F4F4] min-h-screen">
      <Outlet />
    </div>
  );
};

export default CVBuilderRoot;
