import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { requirePermission } from "@/backend/auth/rbac";

const f = createUploadthing();

export const ourFileRouter = {
  productImage: f({
    "image/jpeg": { maxFileSize: "4MB", maxFileCount: 6 },
    "image/png": { maxFileSize: "4MB", maxFileCount: 6 },
    "image/webp": { maxFileSize: "4MB", maxFileCount: 6 },
  })
    .middleware(async () => {
      try {
        const user = await requirePermission("products:write");
        return { userId: user.id };
      } catch {
        throw new UploadThingError("Unauthorized");
      }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
