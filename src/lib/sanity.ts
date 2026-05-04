import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";

export const client = createClient({
  projectId: "26elnzsa", // Replace with your Sanity project ID
  dataset: "production",
  useCdn: false, // `false` if you want to ensure fresh data
  apiVersion: "2023-05-03", // Use a recent date for the API version
});

const builder = imageUrlBuilder(client);

export function urlFor(source: any) {
  return builder.image(source);
}
