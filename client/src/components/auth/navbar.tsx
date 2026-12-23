import React from "react";
import MaxWidthWrapper from "@/components/public/MaxWidthWrapper";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

const AuthNavbar = () => {
  return (
    <MaxWidthWrapper className="px-5 md:px-10">
      <nav className="w-full py-6 flex justify-between items-center">
        <Link href="/">
          <BrandLogo />
        </Link>
        <ThemeToggle />
      </nav>
    </MaxWidthWrapper>
  );
};

export default AuthNavbar;
