import assert from "node:assert/strict";
import test from "node:test";
import {
  buildPaiTextModelClientContext,
  findLatestPaiTextModelRoute,
  isPaiTextModelRouteId,
  PAI_CLIENT_CONTEXT_MODEL_ROUTE_KEY,
  PAI_DEFAULT_TEXT_MODEL_ID,
  resolvePaiTextModelId,
} from "../pai-models.ts";

test("resolves allowlisted routes to the free-tier zero-key model id", () => {
  assert.equal(PAI_DEFAULT_TEXT_MODEL_ID, "deepseek/deepseek-v4.1-flash-1214");
  assert.equal(resolvePaiTextModelId("auto"), PAI_DEFAULT_TEXT_MODEL_ID);
  assert.equal(resolvePaiTextModelId("deepseek-v4.1-flash"), PAI_DEFAULT_TEXT_MODEL_ID);
});

test("falls back to the default model for unknown or legacy route ids", () => {
  assert.equal(resolvePaiTextModelId(undefined), PAI_DEFAULT_TEXT_MODEL_ID);
  assert.equal(resolvePaiTextModelId("gemini-cloud"), PAI_DEFAULT_TEXT_MODEL_ID);
  assert.equal(resolvePaiTextModelId("openai/gpt-9"), PAI_DEFAULT_TEXT_MODEL_ID);
  assert.equal(resolvePaiTextModelId(""), PAI_DEFAULT_TEXT_MODEL_ID);
  assert.equal(isPaiTextModelRouteId("auto"), true);
  assert.equal(isPaiTextModelRouteId("gemini-cloud"), false);
  assert.equal(isPaiTextModelRouteId("image-gen"), false);
});

test("builds the ephemeral clientContext payload sent with each turn", () => {
  assert.deepEqual(buildPaiTextModelClientContext("auto"), {
    [PAI_CLIENT_CONTEXT_MODEL_ROUTE_KEY]: "auto",
  });
  assert.deepEqual(buildPaiTextModelClientContext("deepseek-v4.1-flash"), {
    [PAI_CLIENT_CONTEXT_MODEL_ROUTE_KEY]: "deepseek-v4.1-flash",
  });
});

const CONTEXT_MESSAGE = {
  content: `Client context: {"${PAI_CLIENT_CONTEXT_MODEL_ROUTE_KEY}":"deepseek-v4.1-flash"}`,
  role: "user",
};

test("finds the latest route in eve client-context messages", () => {
  const messages = [
    { content: "مرحبا", role: "user" },
    CONTEXT_MESSAGE,
    { content: "ما الطقس في الرياض؟", role: "user" },
  ];

  assert.equal(findLatestPaiTextModelRoute(messages), "deepseek-v4.1-flash");
});

test("parses part-array user content and skips other roles", () => {
  const messages = [
    CONTEXT_MESSAGE,
    { content: [{ text: "Client context: not json" }], role: "user" },
    {
      content: `Client context: {"${PAI_CLIENT_CONTEXT_MODEL_ROUTE_KEY}":"auto"}`,
      role: "system",
    },
  ];

  assert.equal(findLatestPaiTextModelRoute(messages), "deepseek-v4.1-flash");
});

test("ignores malformed, foreign, and missing client context", () => {
  assert.equal(
    findLatestPaiTextModelRoute([
      { content: "Client context: {invalid json", role: "user" },
    ]),
    undefined,
  );
  assert.equal(
    findLatestPaiTextModelRoute([
      {
        content: `Client context: {"otherKey":"deepseek-v4.1-flash"}`,
        role: "user",
      },
    ]),
    undefined,
  );
  assert.equal(
    findLatestPaiTextModelRoute([
      { content: "Plain message without context", role: "user" },
    ]),
    undefined,
  );
  assert.equal(findLatestPaiTextModelRoute([]), undefined);
});

test("rejects arbitrary model ids injected through client context", () => {
  assert.equal(
    findLatestPaiTextModelRoute([
      {
        content: `Client context: {"${PAI_CLIENT_CONTEXT_MODEL_ROUTE_KEY}":"anthropic/claude-opus-4.8"}`,
        role: "user",
      },
    ]),
    undefined,
  );
});
