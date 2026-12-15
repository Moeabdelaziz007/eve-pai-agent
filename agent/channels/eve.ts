import { eveChannel } from "eve/channels/eve";
import { localDev, vercelOidc } from "eve/channels/auth";
import {
  betterAuthEveAuth,
  openGuestEveAuth,
  passwordEveAuth,
} from "@/lib/eve-auth";

export default eveChannel({
  auth: [
    betterAuthEveAuth,
    passwordEveAuth,
    openGuestEveAuth,
    vercelOidc(),
    localDev(),
  ],
  uploadPolicy: "disabled",
});
