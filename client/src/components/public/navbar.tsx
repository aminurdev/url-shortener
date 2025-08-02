"use client";
import Link from "next/link";
import React from "react";
import { Button } from "../ui/button";
import MaxWidthWrapper from "./MaxWidthWrapper";
import { NavMenu } from "./navigation-menu";
import { useAuth } from "@/hooks/use-auth";

const Navbar = () => {
  const { user } = useAuth();

  return (
    <div className="shadow-sm absolute top-0 w-full backdrop-blur z-10">
      <MaxWidthWrapper>
        <div className="w-full py-5 flex items-center gap-5">
          <Link href="/" className="font-semibold text-3xl">
            Shorten
          </Link>
          <div className="hidden md:flex">
            <NavMenu />
          </div>
          <div className="flex gap-5 flex-1 justify-end">
            {user ? (
              <Link href="/dashboard">
                <Button size="sm" variant="outline">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button size="sm" variant="outline">
                    Login
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">Sign-up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </MaxWidthWrapper>
    </div>
  );
};

export default Navbar;
