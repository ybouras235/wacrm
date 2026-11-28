import { describe, expect, it } from "vitest";
import { signSession, verifySession } from "./session";

const SECRET = "x".repeat(40);

describe("signed admin sessions", () => {
  it("round-trips a valid token", async () => {
    const exp = Math.floor(Date.now() / 1000) + 60;
    const token = await signSession({ sub: "a@b.c", exp, ver: 1 }, SECRET);
    expect(await verifySession(token, SECRET)).toEqual({ sub: "a@b.c", exp, ver: 1 });
  });

  it("rejects tampered, foreign and expired tokens", async () => {
    const exp = Math.floor(Date.now() / 1000) + 60;
    const token = await signSession({ sub: "a@b.c", exp, ver: 1 }, SECRET);
    const [body, sig] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "evil", exp, ver: 1 })).toString("base64url");
    expect(await verifySession(`${forged}.${sig}`, SECRET)).toBeNull();
    expect(await verifySession(`${body}.${sig}`, "y".repeat(40))).toBeNull();
    expect(await verifySession(token, SECRET, (exp + 1) * 1000)).toBeNull();
    expect(await verifySession("garbage", SECRET)).toBeNull();
    expect(await verifySession(undefined, SECRET)).toBeNull();
  });
});
