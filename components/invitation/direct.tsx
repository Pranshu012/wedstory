"use client";
// Compatibility exports for older product integrations. The viewer loads only
// the chosen renderer and preserves the device frame throughout.
export {
  Device as DirectDevice,
  Invitation as DirectInvitation,
} from "./viewer";
