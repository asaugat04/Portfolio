import { networkInterfaces } from "node:os";

/** This computer's addresses on the local network, so a phone can open the dev server. Always empty in production. */
export const localAddresses =
  process.env.NODE_ENV === "development"
    ? Object.values(networkInterfaces())
        .flatMap((addresses) => addresses ?? [])
        .filter(({ family, internal }) => family === "IPv4" && !internal)
        .map(({ address }) => address)
    : [];

/** The dev server may run on any port, so sign-in accepts all of them, on this computer only. */
export const devOrigins =
  process.env.NODE_ENV === "development" ? ["localhost", ...localAddresses].map((host) => `http://${host}:*`) : [];
