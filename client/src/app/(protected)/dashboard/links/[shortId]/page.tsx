"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { LinkAnalytics } from "@/components/dashboard/analytics/link-analytics";
import apiInstance from "@/utils/apiInstance";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface LinkData {
  _id: string;
  shortId: string;
  title: string;
  redirectURL: string;
  shortURL: string;
  qrCode: string | null;
  totalClicks: number;
  uniqueVisitors: number;
}

export default function LinkPage() {
  const params = useParams();
  const shortId = params.shortId as string;
  const [link, setLink] = useState<LinkData | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchLink = async () => {
      try {
        setLoading(true);
        const response = await apiInstance.get(`/url/${shortId}`);
        setLink(response.data);
      } catch (error) {
        console.error("Error fetching link:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load link data",
        });
      } finally {
        setLoading(false);
      }
    };

    if (shortId) {
      fetchLink();
    }
  }, [shortId, toast]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto w-full space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-[520px] w-full rounded-xl" />
      </div>
    );
  }

  if (!link) {
    return (
      <div className="max-w-6xl mx-auto w-full space-y-6">
        <h1 className="text-3xl font-bold">Link not found</h1>
        <div className="bg-card border rounded-xl p-12 text-center space-y-4">
          <p className="text-muted-foreground">
            The link you are looking for does not exist or has been deleted.
          </p>
          <Button asChild variant="outline">
            <Link href="/dashboard/links">Back to Links</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Link Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Detailed visitor telemetry powered by ip-api.com
          </p>
        </div>
        <Button variant="outline" size="sm" asChild className="w-fit">
          <Link href="/dashboard/links">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Links
          </Link>
        </Button>
      </div>

      <LinkAnalytics linkId={link._id} shortURL={link.shortURL} />
    </div>
  );
}
