import React from 'react';
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: string | boolean;
}

const StatusBadge = ({ status }: StatusBadgeProps) => {
  // Handle boolean values
  if (typeof status === 'boolean') {
    if (status === true) {
      return <Badge className="bg-green-500 hover:bg-green-600">On</Badge>;
    } else {
      return <Badge variant="outline">Off</Badge>;
    }
  }
  
  // Handle string values (keeping existing behavior)
  if (status === "On" || status === "Yes" || status === "true") {
    return <Badge className="bg-green-500 hover:bg-green-600">{status}</Badge>;
  } else if (status === "Off" || status === "No" || status === "false") {
    return <Badge variant="outline">{status}</Badge>;
  }
  
  return <Badge>{status}</Badge>;
};

export default StatusBadge;
