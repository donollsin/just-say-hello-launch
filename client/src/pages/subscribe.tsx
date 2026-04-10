import { Redirect } from "wouter";

/** Community access is soft entry on /membership (email, no checkout). Old /subscribe links land there. */
export default function Subscribe() {
  return <Redirect to="/membership" replace />;
}
