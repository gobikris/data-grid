import React, { useRef } from "react";
import Grid from "@/app/components/Grid";

export default function GridTestWrapper(props) {
  const gridRef = useRef();
  return <Grid ref={gridRef} data-testid="grid-under-test" {...props} />;
}
