import { createRouteHandler } from "uploadthing/next";
import { ourFileRouter } from "@/backend/services/uploadthing";

export const { GET, POST } = createRouteHandler({
  router: ourFileRouter,
});
